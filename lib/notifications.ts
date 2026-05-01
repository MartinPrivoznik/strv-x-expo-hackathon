import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { addAdminToken, removeAdminToken } from './firestore';

export const ORDERS_CHANNEL_ID = 'orders';

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ORDERS_CHANNEL_ID, {
    name: 'New Orders',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#B5573A',
  });
}

async function ensurePermission(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  if (!existing.canAskAgain) return false;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

async function getDeviceFcmToken(): Promise<string | null> {
  try {
    const token = await Notifications.getDevicePushTokenAsync();
    return token.data ?? null;
  } catch {
    return null;
  }
}

export async function registerAdminPushToken(uid: string): Promise<string | null> {
  if (!Device.isDevice) return null;
  const granted = await ensurePermission();
  if (!granted) return null;
  await ensureAndroidChannel();
  const token = await getDeviceFcmToken();
  if (!token) return null;
  try {
    await addAdminToken(uid, token);
  } catch {
    // tolerate failure — admin can still operate without push
  }
  return token;
}

export async function unregisterAdminPushToken(uid: string): Promise<void> {
  if (!Device.isDevice) return;
  const token = await getDeviceFcmToken();
  if (!token) return;
  try {
    await removeAdminToken(uid, token);
  } catch {
    // best effort
  }
}
