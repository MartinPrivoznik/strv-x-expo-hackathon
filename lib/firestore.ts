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
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

import { db } from './firebase';

// ---------- Types ----------

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'cancelled';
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
};

export type Table = {
  id: string;
  label: string;
  sessionActive: boolean;
};

export type ShishaOrder = {
  id: string;
  tableId: string;
  type: 'shisha';
  status: OrderStatus;
  createdAt: Timestamp;
  payload: ShishaPayload;
};

export type TeaOrder = {
  id: string;
  tableId: string;
  type: 'tea';
  status: OrderStatus;
  createdAt: Timestamp;
  payload: TeaPayload;
};

export type Order = ShishaOrder | TeaOrder;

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
    const base = {
      id: snap.id,
      tableId: data.tableId as string,
      status: data.status as OrderStatus,
      createdAt: (data.createdAt as Timestamp) ?? Timestamp.now(),
    };
    if (data.type === 'shisha') {
      return { ...base, type: 'shisha', payload: data.payload as ShishaPayload };
    }
    return { ...base, type: 'tea', payload: data.payload as TeaPayload };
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

export type CreateOrderInput =
  | { tableId: string; type: 'shisha'; payload: ShishaPayload }
  | { tableId: string; type: 'tea'; payload: TeaPayload };

export async function createOrder(input: CreateOrderInput): Promise<string> {
  const ref = await addDoc(collection(db, 'orders'), {
    ...input,
    status: 'pending' satisfies OrderStatus,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await updateDoc(doc(db, 'orders', id), { status });
}

export type OrdersFilter = OrderStatus | 'all';

export function subscribeOrders(
  filter: OrdersFilter,
  onChange: (orders: Order[]) => void,
  onError?: (err: Error) => void,
) {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
  if (filter !== 'all') constraints.unshift(where('status', '==', filter));
  const q = query(ordersCollection(), ...constraints);
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => d.data())),
    (err) => onError?.(err),
  );
}

export function subscribeOrder(id: string, onChange: (order: Order | null) => void) {
  return onSnapshot(orderDoc(id), (snap) => onChange(snap.exists() ? snap.data() : null));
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
