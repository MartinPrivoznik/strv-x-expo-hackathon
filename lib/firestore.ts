import {
  type DocumentData,
  type DocumentReference,
  type FirestoreDataConverter,
  type QueryConstraint,
  Timestamp,
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import { db } from './firebase';

// ---------- Types ----------

export type OrderStatus = 'pending' | 'preparing' | 'done' | 'paid' | 'cancelled';

/** Statuses that count as "open" — i.e. still owed by the table. */
export const ACTIVE_STATUSES: OrderStatus[] = ['pending', 'preparing', 'done'];
export type OrderType = 'shisha' | 'tea';

export type ShishaIngredient =
  | 'apple'
  | 'mango'
  | 'lemon'
  | 'grape'
  | 'strawberry'
  | 'peach'
  | 'watermelon'
  | 'blueberry'
  | 'mint'
  | 'basil'
  | 'eucalyptus'
  | 'ice';

export type ShishaPayload = {
  ingredients: Partial<Record<ShishaIngredient, number>>;
  strength: number;
  /** Price in Czech koruna at the moment of ordering. */
  priceCzk: number;
};

export type TeaGroup = 'green' | 'puerh' | 'oolong';
export type TeaPrep = 'gongfu' | 'single';
export type Teaware = 'glass' | 'clay' | 'decorated';

export type TeaPayload = {
  prep: TeaPrep;
  teaId: string;
  teaName: string;
  teaGroup: TeaGroup;
  teaware: Teaware;
  temperatureC: number;
  /** Price in Czech koruna at the moment of ordering. */
  priceCzk: number;
};

export type Table = {
  id: string;
  label: string;
  sessionActive: boolean;
};

export type Order = {
  id: string;
  tableId: string;
  status: OrderStatus;
  createdAt: Timestamp;
  paidAt?: Timestamp;
  shisha?: ShishaPayload;
  tea?: TeaPayload;
};

export function orderHasShisha(order: Order): order is Order & { shisha: ShishaPayload } {
  return !!order.shisha;
}

export function orderHasTea(order: Order): order is Order & { tea: TeaPayload } {
  return !!order.tea;
}

export function orderTotalCzk(order: Pick<Order, 'shisha' | 'tea'>): number {
  return (order.shisha?.priceCzk ?? 0) + (order.tea?.priceCzk ?? 0);
}

export type Admin = {
  uid: string;
  displayName: string;
  fcmTokens: string[];
};

// ---------- Converters ----------

const tableConverter: FirestoreDataConverter<Table> = {
  toFirestore: ({ id: _id, ...data }) => data as DocumentData,
  fromFirestore: (snap) => {
    const data = snap.data();
    return {
      id: snap.id,
      label: (data.label as string) ?? snap.id,
      sessionActive: Boolean(data.sessionActive),
    };
  },
};

const orderConverter: FirestoreDataConverter<Order> = {
  toFirestore: ({ id: _id, ...data }) => data as DocumentData,
  fromFirestore: (snap) => {
    const data = snap.data();
    return {
      id: snap.id,
      tableId: data.tableId as string,
      status: data.status as OrderStatus,
      createdAt: (data.createdAt as Timestamp) ?? Timestamp.now(),
      paidAt: data.paidAt as Timestamp | undefined,
      shisha: data.shisha as ShishaPayload | undefined,
      tea: data.tea as TeaPayload | undefined,
    };
  },
};

const adminConverter: FirestoreDataConverter<Admin> = {
  toFirestore: ({ uid: _uid, ...data }) => data as DocumentData,
  fromFirestore: (snap) => {
    const data = snap.data();
    return {
      uid: snap.id,
      displayName: (data.displayName as string) ?? '',
      fcmTokens: ((data.fcmTokens as string[] | undefined) ?? []).filter(Boolean),
    };
  },
};

// ---------- Refs ----------

export function tablesCollection() {
  return collection(db, 'tables').withConverter(tableConverter);
}

export function ordersCollection() {
  return collection(db, 'orders').withConverter(orderConverter);
}

export function orderDoc(id: string) {
  return doc(db, 'orders', id).withConverter(orderConverter);
}

export function adminDoc(uid: string): DocumentReference<Admin> {
  return doc(db, 'admins', uid).withConverter(adminConverter);
}

// ---------- Queries ----------

export async function getTableById(tableId: string): Promise<Table | null> {
  const ref = doc(db, 'tables', tableId).withConverter(tableConverter);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export type CreateOrderInput = {
  tableId: string;
  shisha?: ShishaPayload;
  tea?: TeaPayload;
};

export async function createOrder(input: CreateOrderInput): Promise<string> {
  if (!input.shisha && !input.tea) {
    throw new Error('Order must include shisha, tea, or both.');
  }
  const doc: Record<string, unknown> = {
    tableId: input.tableId,
    status: 'pending' satisfies OrderStatus,
    createdAt: serverTimestamp(),
  };
  if (input.shisha) doc.shisha = input.shisha;
  if (input.tea) doc.tea = input.tea;
  const ref = await addDoc(collection(db, 'orders'), doc);
  return ref.id;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await updateDoc(doc(db, 'orders', id), { status });
}

export type OrdersFilter = OrderStatus | 'all' | 'active';

export function subscribeOrders(
  filter: OrdersFilter,
  onChange: (orders: Order[]) => void,
  onError?: (err: Error) => void,
) {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
  if (filter === 'active') {
    constraints.unshift(where('status', 'in', ACTIVE_STATUSES));
  } else if (filter !== 'all') {
    constraints.unshift(where('status', '==', filter));
  }
  const q = query(ordersCollection(), ...constraints);
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => d.data())),
    (err) => onError?.(err),
  );
}

/**
 * Mark every still-open order at the given table as `paid`. Used when staff
 * cashes out a table at the end of a session. Returns the number of orders
 * that were updated.
 */
export async function markTablePaid(tableId: string): Promise<number> {
  const q = query(
    ordersCollection(),
    where('tableId', '==', tableId),
    where('status', 'in', ACTIVE_STATUSES),
  );
  const snap = await getDocs(q);
  if (snap.empty) return 0;
  const batch = writeBatch(db);
  snap.forEach((d) => {
    batch.update(d.ref, { status: 'paid' satisfies OrderStatus, paidAt: serverTimestamp() });
  });
  await batch.commit();
  return snap.size;
}

export function subscribeOrder(id: string, onChange: (order: Order | null) => void) {
  return onSnapshot(orderDoc(id), (snap) => onChange(snap.exists() ? snap.data() : null));
}

/**
 * One-shot fetch of every still-open order, newest first. Used by the Tables
 * view, which deliberately avoids a live subscription so the staff isn't
 * disrupted by reflows mid-checkout.
 */
export async function fetchActiveOrders(): Promise<Order[]> {
  const q = query(
    ordersCollection(),
    where('status', 'in', ACTIVE_STATUSES),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data());
}

// ---------- Admin doc ----------

export async function ensureAdminDoc(uid: string, displayName: string): Promise<void> {
  const ref = adminDoc(uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { uid, displayName, fcmTokens: [] });
  }
}

export async function addAdminToken(uid: string, token: string): Promise<void> {
  await updateDoc(doc(db, 'admins', uid), { fcmTokens: arrayUnion(token) });
}

export async function removeAdminToken(uid: string, token: string): Promise<void> {
  await updateDoc(doc(db, 'admins', uid), { fcmTokens: arrayRemove(token) });
}
