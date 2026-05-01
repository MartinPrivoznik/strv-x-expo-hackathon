import Constants from 'expo-constants';

type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as { firebase?: FirebaseConfig };

if (!extra.firebase) {
  throw new Error('Missing firebase config in app.json extra.firebase');
}

export const firebaseConfig: FirebaseConfig = extra.firebase;

export const isFirebaseConfigured =
  !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'REPLACE_ME';
