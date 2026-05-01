import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { logger } from 'firebase-functions/v2';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';

initializeApp();

export const onNewOrder = onDocumentCreated('orders/{orderId}', async (event) => {
  const order = event.data?.data();
  if (!order) return;

  const orderId = event.params.orderId;
  const tableId = order.tableId as string | undefined;
  const hasShisha = !!order.shisha;
  const hasTea = !!order.tea;

  if (!tableId || (!hasShisha && !hasTea)) {
    logger.warn('Order missing required fields', { orderId, tableId, hasShisha, hasTea });
    return;
  }

  const db = getFirestore();
  const adminsSnap = await db.collection('admins').get();
  const tokens: string[] = [];
  adminsSnap.forEach((d) => {
    const fcmTokens = (d.data().fcmTokens as string[] | undefined) ?? [];
    for (const t of fcmTokens) if (t) tokens.push(t);
  });

  if (tokens.length === 0) {
    logger.info('No admin tokens registered, skipping push', { orderId });
    return;
  }

  // Try to enrich with table label.
  let tableLabel = tableId;
  try {
    const tableSnap = await db.collection('tables').doc(tableId).get();
    if (tableSnap.exists) {
      tableLabel = (tableSnap.data()?.label as string) ?? tableId;
    }
  } catch (err) {
    logger.warn('Failed to read table label', { tableId, err });
  }

  const messaging = getMessaging();
  const title = 'New Order';
  const what =
    hasShisha && hasTea ? 'Shisha + Tea' : hasShisha ? 'Shisha' : 'Tea';
  const body = `${what} order from ${tableLabel}`;

  try {
    const result = await messaging.sendEachForMulticast({
      tokens,
      notification: { title, body },
      data: { orderId, tableId, hasShisha: String(hasShisha), hasTea: String(hasTea) },
      android: { priority: 'high', notification: { channelId: 'orders', sound: 'default' } },
      apns: { payload: { aps: { sound: 'default', badge: 1 } } },
    });

    logger.info('Push fanout result', {
      orderId,
      successCount: result.successCount,
      failureCount: result.failureCount,
    });

    // Clean up invalid tokens.
    const invalid: string[] = [];
    result.responses.forEach((res, idx) => {
      if (!res.success) {
        const code = res.error?.code ?? '';
        if (
          code === 'messaging/registration-token-not-registered' ||
          code === 'messaging/invalid-registration-token'
        ) {
          invalid.push(tokens[idx]);
        }
      }
    });
    if (invalid.length > 0) {
      const batch = db.batch();
      adminsSnap.forEach((d) => {
        const fcmTokens = (d.data().fcmTokens as string[] | undefined) ?? [];
        const filtered = fcmTokens.filter((t) => !invalid.includes(t));
        if (filtered.length !== fcmTokens.length) {
          batch.update(d.ref, { fcmTokens: filtered });
        }
      });
      await batch.commit();
    }
  } catch (err) {
    logger.error('Failed to send push', { orderId, err });
  }
});
