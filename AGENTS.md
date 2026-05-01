# Tearoom Orders App — Agent Instructions

This file provides comprehensive guidance for AI agents building and extending this Expo application. Read it fully before generating or modifying any code.

---

## Project Overview

A self-service ordering app for a tearoom / shisha lounge. Users scan a QR code at their table to begin a session, then order shisha or tea through guided, visual flows. Staff receive push notifications when new orders arrive.

**Target platforms:** iOS-first. Android is supported but iOS feel and polish takes priority. Web is not supported.

### iOS-first design principles

The app must feel like a first-class native iOS application. Whenever there is a choice, prefer the platform-native solution:

- **Components:** Use Expo / Apple-platform components wherever possible — `expo-image`, `expo-camera`, `expo-symbols` (SF Symbols on iOS), `expo-haptics`, `expo-blur`. Avoid third-party UI kits that override native look-and-feel.
- **Icons:** SF Symbols via `IconSymbol` from `components/ui/icon-symbol`. Material Icons fallback only for Android.
- **Typography:** System fonts via `Fonts.serif` / `Fonts.rounded` from `constants/theme.ts` — these resolve to `ui-serif` / `ui-rounded` on iOS, giving the native Dynamic Type feel.
- **Motion:** All animations use Reanimated 4 worklets with `withSpring` (damping/mass tuned to feel like UIKit defaults) — never the legacy `Animated` API. Springs over linear timings for any interaction.
- **Haptics:** Trigger `expo-haptics` aggressively on all meaningful interactions (taps, slider boundaries, drops, confirmations). iOS Taptic Engine feedback is what makes the app feel "alive."
- **Gestures:** `react-native-gesture-handler` for any swipe/drag/long-press, with rubber-band edges and momentum that match iOS physics.
- **Safe areas:** Always respect notch/home indicator via `useSafeAreaInsets`. Never hardcode top/bottom padding.
- **Status bar:** Translucent and adaptive to the screen's content (`StatusBar style="auto"`).
- **Navigation:** Native iOS stack transitions (the default in Expo Router). Modal sheets for one-off flows (camera permission prompt, admin login).
- **Color & material:** Warm, muted palette already defined in `constants/theme.ts`. Layer translucent surfaces (`expo-blur` for headers/overlays) where it adds depth.

### Minigame ordering experience

The shisha and tea ordering flows must feel **gamified** — like a small interactive minigame — while remaining genuinely usable for paying customers in a real venue:

- Tactile, oversized tap targets with spring scale animations on press
- Visual feedback for every action (drop animations, ingredient counters animating in real time)
- Live-updating progress indicators (bowl fill ring, tea tray composition)
- Undo as a first-class action, not buried
- Celebratory feedback when reaching 100% / confirming an order (haptic + visual)
- Slider boundary haptics so the user can feel min/max
- Sound is optional — haptics carry the feedback weight

Keep the gamification *grounded*. No score counters, no badges, no cartoon styling. The "game" feel comes from responsiveness and tactile feedback layered over a refined, minimal aesthetic.

---

## Tech Stack

| Concern            | Technology                                        |
| ------------------ | ------------------------------------------------- |
| Framework          | Expo SDK 54 / Expo Router 6                       |
| Language           | TypeScript (strict)                               |
| React              | React 19 with React Compiler enabled              |
| React Native       | 0.81 — New Architecture enabled                   |
| Animations         | React Native Reanimated 4                         |
| Gestures           | React Native Gesture Handler                      |
| Haptics            | `expo-haptics` (already installed)                |
| Backend            | Firebase (Firestore, Auth, Cloud Messaging)       |
| Push Notifications | Firebase Cloud Messaging via `expo-notifications` |
| Data fetching      | React Query or `expo-router` data loaders         |

---

## Skills

Always consult the relevant skill files before implementing a feature. Skills contain authoritative, up-to-date patterns for this project's toolchain.

| Skill                         | When to use                                                   |
| ----------------------------- | ------------------------------------------------------------- |
| `building-native-ui`          | Any screen, layout, navigation, animations, native components |
| `native-data-fetching`        | API calls, Firestore queries, React Query setup, caching      |
| `react-native-best-practices` | Performance, FPS, bundle size, re-renders, memory leaks       |
| `firebase-basics`             | Firebase CLI, project init, configuration                     |
| `firebase-auth-basics`        | Admin authentication (email/password)                         |
| `firebase-firestore-standard` | Orders, tables, admin tokens — all Firestore operations       |
| `firebase-ai-logic-basics`    | Only if AI-driven features are added later                    |
| `expo-dev-client`             | Dev builds required for push notifications and camera         |
| `expo-deployment`             | Production builds, App Store, Play Store                      |
| `expo-module`                 | Native module extensions (not needed for initial build)       |
| `expo-tailwind-setup`         | If Tailwind/NativeWind styling is adopted                     |

---

## Project Structure

Follow Expo Router file-based routing conventions. Extend the existing structure:

```
app/
  _layout.tsx                  # Root layout — providers, auth gate, notification listener
  modal.tsx                    # Reusable modal shell
  (tabs)/
    _layout.tsx                # Tab navigator (remove/repurpose for admin panel)
    index.tsx                  # Redirect → access screen
  (access)/
    _layout.tsx
    index.tsx                  # QR scan screen
    home.tsx                   # Post-scan hub (table confirmed)
  (ordering)/
    _layout.tsx
    shisha/
      index.tsx                # Step 1: Build bowl
      strength.tsx             # Step 2: Heat / strength slider
      confirm.tsx              # Step 3: Confirmation
    tea/
      index.tsx                # Step 1: Preparation method
      select.tsx               # Step 2: Tea selection (Gong Fu)
      setup.tsx                # Step 3: Tea tray setup + teaware
      confirm.tsx              # Step 4: Confirmation
  (admin)/
    _layout.tsx                # Auth guard — redirect to login if unauthenticated
    login.tsx                  # Admin login screen
    orders.tsx                 # Live order list
    order/
      [id].tsx                 # Order detail (opened from push notification)
components/
  ui/                          # Reusable primitives (buttons, cards, sliders, etc.)
  shisha/                      # Shisha-specific components
  tea/                         # Tea-specific components
  notifications/               # Notification banner, permission prompt
constants/
  theme.ts                     # Colors, fonts, spacing — extend as needed
  config.ts                    # Firebase config, app constants
hooks/
  use-auth.ts                  # Auth state (Firebase)
  use-table.ts                 # Current table session state
  use-notifications.ts         # Push notification registration and handling
  use-order.ts                 # Order state machine (shisha / tea)
lib/
  firebase.ts                  # Firebase app init (singleton)
  firestore.ts                 # Typed Firestore helpers
  notifications.ts             # FCM token management, send helpers
  auth.ts                      # Auth helpers
store/
  table-store.ts               # Zustand (or React context) for table session
  order-store.ts               # Order builder state
```

---

## Routing & Navigation

- Use **Expo Router 6** file-based routing exclusively. Never use `react-navigation` directly.
- Group routes with `(group)` folders to segment customer and admin flows.
- Use `router.replace` (not `push`) after QR scan and after login so back navigation cannot return to those entry screens.
- Deep link from push notifications into `/(admin)/order/[id]` using the app scheme `tearoomordersapp://`.
- Protect `(admin)` routes with a layout that checks auth state before rendering children.

---

## Styling & UI

- Use `StyleSheet.create` for all styles. Keep styles co-located with components.
- Reference colors from `constants/theme.ts`. Extend it for new semantic tokens (e.g., `primary`, `surface`, `danger`).
- Use the system font stack already defined in `constants/theme.ts` (`Fonts`).
- Support both **light and dark mode** via `useColorScheme` from `hooks/use-color-scheme.ts`.
- Layouts must respect safe areas using `SafeAreaView` or `useSafeAreaInsets`.
- Use `expo-image` (already installed) for all image rendering — not `Image` from React Native.
- Prefer `Pressable` over `TouchableOpacity`. Apply `android_ripple` for Android feedback.
- Animate with `react-native-reanimated` (v4 API — `useSharedValue`, `useAnimatedStyle`, `withSpring`, `withTiming`). Never use the deprecated `Animated` API from React Native core.
- Use `react-native-gesture-handler` for swipe, drag, and long-press interactions.
- Target a **minimal, warm aesthetic**: muted earth tones, generous whitespace, serif/rounded type for headings.

---

## Haptics

Use `expo-haptics` (already installed) for all significant interactions:

```ts
import * as Haptics from "expo-haptics";

// Button press / selection
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

// Successful order confirmation
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

// Error / validation fail
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

// Reaching min/max on sliders
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);

// Ingredient drop / tea selection
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
```

Trigger haptics on:

- Ingredient selection / deselection (shisha bowl)
- Undo action
- Bowl reaching 100%
- Strength slider reaching 1 or 10
- Tea type / teaware selection
- Order confirmation
- Admin login success / error
- Notification tap

---

## Firebase Integration

### Setup

1. Initialize Firebase using the `firebase-basics` skill.
2. Store Firebase config in `constants/config.ts`. Never hardcode credentials in component files.
3. Initialize the Firebase app singleton in `lib/firebase.ts`; export `db`, `auth`, and `messaging` instances.

### Firestore Collections

```
tables/{tableId}
  - id: string
  - label: string           # e.g. "Table 7"
  - sessionActive: boolean

orders/{orderId}
  - tableId: string
  - status: "pending" | "preparing" | "ready" | "completed" | "cancelled"
  - createdAt: Timestamp
  - shisha?: ShishaPayload  # optional — present if the order includes a bowl
  - tea?: TeaPayload        # optional — present if the order includes tea
  # at least one of shisha / tea must be set

# ShishaPayload
  - ingredients: { [ingredientId]: number }   # percentages e.g. { apple: 30 }
  - strength: number                          # 1..10
  - priceCzk: number                          # snapshot at order time (always 250)

# TeaPayload
  - prep: "gongfu" | "single"
  - teaId: string
  - teaName: string
  - teaGroup: "green" | "puerh" | "oolong"
  - teaware: "glass" | "clay" | "decorated"
  - temperatureC: number                      # 60..100
  - priceCzk: number                          # snapshot at order time, 60..120

admins/{uid}
  - displayName: string
  - fcmTokens: string[]     # all active device tokens for this admin
```

### Pricing

Czech koruna (CZK / Kč). Integer values, no haléř.

| Item | Price |
| --- | --- |
| Shisha bowl (any composition, any strength) | **250 Kč** flat |
| Tea — Sencha | 60 Kč |
| Tea — Tie Guan Yin | 70 Kč |
| Tea — Dragon Well | 80 Kč |
| Tea — Shou Pu-erh | 90 Kč |
| Tea — Mi Lan Xiang | 100 Kč |
| Tea — Sheng Pu-erh | 110 Kč |
| Tea — Gyokuro | 120 Kč |
| Tea — Da Hong Pao | 120 Kč |

- Single source of truth: `SHISHA_PRICE_CZK` constant in [`lib/pricing.ts`](lib/pricing.ts) for shisha; `priceCzk` field on each entry in [`components/tea/teas.ts`](components/tea/teas.ts) for teas.
- Always format prices with `formatCzk(amount)` from `lib/pricing.ts` (`"250 Kč"`, with a space before the symbol — Czech convention).
- The `priceCzk` is **snapshotted into the order document** at submission time. Don't recompute totals from the catalog when displaying historical orders — read from `order.shisha.priceCzk` and `order.tea.priceCzk`.
- Order total = `(order.shisha?.priceCzk ?? 0) + (order.tea?.priceCzk ?? 0)`. Use `orderTotalCzk(order)` from `lib/firestore.ts`.
- Show the per-tea price in the tea selection list and the breakdown + total on every confirm screen and admin order detail.
- When tea prices change, update only the catalog — historical orders keep their original price.

### Security Rules

- `tables` — public read (customers need table info), write only from trusted server context or admin.
- `orders` — customers can create, admins can read/update. Customers cannot read other tables' orders.
- `admins` — authenticated admin users can read/write their own document only.

Follow the `firebase-firestore-standard` skill for rule syntax and deployment.

### Admin Authentication

- Email + password via Firebase Auth (`firebase-auth-basics` skill).
- Persist auth state across app restarts with `AsyncStorage` persistence.
- On login success: store FCM token in the admin's Firestore document (`admins/{uid}.fcmTokens`).
- On logout: remove the device's FCM token from the Firestore document before signing out.

---

## Push Notifications

### Overview

When a new order document is created in Firestore, **all currently logged-in admins** receive a push notification. Tapping the notification opens the order detail screen `/(admin)/order/[id]`.

### Required Packages

Install these packages (they are NOT yet in `package.json`):

```bash
npx expo install expo-notifications expo-device
```

Add the following plugin config to `app.json` under `plugins`:

```json
[
  "expo-notifications",
  {
    "icon": "./assets/images/notification-icon.png",
    "color": "#ffffff",
    "sounds": [],
    "androidMode": "default"
  }
]
```

Also add to `app.json` → `android`:

```json
"googleServicesFile": "./google-services.json"
```

And to `app.json` → `ios`:

```json
"googleServicesFile": "./GoogleService-Info.plist",
"bundleIdentifier": "com.tearoomorders.app"
```

> A development build (`expo-dev-client`) is **required** to test push notifications. Expo Go does not support FCM.

### Token Registration (`lib/notifications.ts`)

```ts
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { doc, arrayUnion, arrayRemove, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

export async function registerAdminPushToken(uid: string): Promise<void> {
  if (!Device.isDevice) return; // simulators won't have real tokens

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") return;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("orders", {
      name: "New Orders",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  const adminRef = doc(db, "admins", uid);
  await updateDoc(adminRef, { fcmTokens: arrayUnion(token) });
}

export async function unregisterAdminPushToken(uid: string): Promise<void> {
  const token = (await Notifications.getExpoPushTokenAsync()).data;
  const adminRef = doc(db, "admins", uid);
  await updateDoc(adminRef, { fcmTokens: arrayRemove(token) });
}
```

### Notification Handler (root `_layout.tsx`)

```ts
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";

// Set foreground handler before the component tree mounts
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Inside root layout component:
const router = useRouter();

useEffect(() => {
  const sub = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const orderId = response.notification.request.content.data?.orderId as
        | string
        | undefined;
      if (orderId) {
        router.push(`/(admin)/order/${orderId}`);
      }
    },
  );
  return () => sub.remove();
}, [router]);
```

### Sending Notifications (Firebase Cloud Function)

Create a Firebase Cloud Function that triggers on `orders/{orderId}` document creation:

```ts
// functions/src/index.ts
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

initializeApp();

export const onNewOrder = onDocumentCreated(
  "orders/{orderId}",
  async (event) => {
    const order = event.data?.data();
    if (!order) return;

    const db = getFirestore();
    const adminsSnap = await db.collection("admins").get();

    const tokens: string[] = [];
    adminsSnap.forEach((doc) => {
      const fcmTokens: string[] = doc.data().fcmTokens ?? [];
      tokens.push(...fcmTokens);
    });

    if (tokens.length === 0) return;

    const messaging = getMessaging();
    const orderId = event.params.orderId;

    await messaging.sendEachForMulticast({
      tokens,
      notification: {
        title: "New Order",
        body: `${order.type === "shisha" ? "Shisha" : "Tea"} order from ${order.tableId}`,
      },
      data: { orderId },
      android: { priority: "high" },
      apns: { payload: { aps: { sound: "default", badge: 1 } } },
    });
  },
);
```

Deploy with `firebase deploy --only functions`.

---

## Access Screen

### QR Scan Flow

- Install `expo-camera` for QR scanning: `npx expo install expo-camera`.
- Request camera permission on screen mount using `useCameraPermissions()`.
- Use `CameraView` with `barcodeScannerSettings={{ barcodeTypes: ['qr'] }}`.
- QR payload must be a JSON string: `{ "tableId": "table-7" }`.
- On successful scan: validate the `tableId` against Firestore, store it in a Zustand store (`store/table-store.ts`), trigger a success haptic, then `router.replace('/(access)/home')`.
- Show a visible scan region overlay (animated border) to guide the user.
- Provide a manual fallback input (hidden, for testing) accessible by long-pressing the scan area.

### Admin Entry Point

- Small **info icon** (`SFSymbols`: `info.circle` / Material: `info-outline`) in the bottom-right corner.
- Tapping opens a bottom sheet or action sheet with an **"Admin Login"** option.
- Navigates to `/(admin)/login`.

---

## Shisha Screen

### State Machine

Manage shisha order state in `store/order-store.ts` using a simple state machine with steps: `build` → `strength` → `confirm`.

### Step 1 — Build Bowl

- Ingredients: fruits (e.g., Apple, Mango, Lemon, Grape, Strawberry), Mint, Ice.
- Each tap adds a fixed percentage to that ingredient (e.g., +10%).
- Total must not exceed 100%. Disable all buttons at 100%.
- Show a circular progress indicator representing bowl fullness.
- Display per-ingredient percentages in real time.
- Undo button removes the last action (stack-based history).
- Animate ingredient additions with a spring drop-in animation (`withSpring`).
- When bowl reaches 100%: trigger `ImpactFeedbackStyle.Medium` haptic + brief celebration animation.

### Step 2 — Strength

- Slider range: 1–10.
- Use `react-native-gesture-handler` PanGestureHandler or a custom `Animated` slider built with Reanimated.
- Animate a "smoke" visual that changes opacity/density based on slider value.
- Trigger `ImpactFeedbackStyle.Rigid` haptic at values 1 and 10.

### Step 3 — Confirmation

- Display summary: ingredient breakdown + strength level.
- Confirm button writes the order to Firestore (`orders` collection) and navigates to a shared success screen.
- On write success: trigger `NotificationFeedbackType.Success` haptic.

---

## Tea Screen

### Step 1 — Preparation Method

- Two options displayed as large tappable cards:
  - **Gong Fu** — traditional Chinese preparation
  - **Single Brew** — simple steep
- Selection triggers `ImpactFeedbackStyle.Light` haptic and navigates to Step 2.

### Step 2 — Tea Selection

- Grouped list of teas:
  - **Green Teas** (e.g., Dragon Well, Gyokuro, Sencha)
  - **Pu-erh Teas** (e.g., Shou Pu-erh, Sheng Pu-erh)
  - **Oolong Teas** (e.g., Tie Guan Yin, Da Hong Pao, Mi Lan Xiang)
- Tapping a group expands it (accordion, animated with `withSpring`).
- Tapping a tea shows a short description overlay, then confirms selection.
- On selection: animate a teapot appearing on the tea tray (Gong Fu → Yixing teapot, Single Brew → glass teapot).
- Undo returns to tea group selection.

### Step 3 — Setup & Teaware

- Animate tea leaves dropping into a dish (mirror the ingredient drop animation from Shisha).
- Teaware selector:
  - Glass set
  - Clay set
  - Decorated set
- Temperature slider: 60°C – 100°C.
  - Default: 70°C for Green teas, 95°C for Oolong/Pu-erh.
  - Trigger haptic at boundary values (60°C and 100°C).

### Step 4 — Confirmation

- All chosen elements shown on a visual tea tray.
- Same shared confirmation flow as Shisha: write to Firestore, success haptic, success screen.

---

## Admin Panel

### Login Screen (`/(admin)/login.tsx`)

- Clean, minimal form: email + password.
- Use `firebase-auth-basics` skill for `signInWithEmailAndPassword`.
- On success: call `registerAdminPushToken(uid)`, then `router.replace('/(admin)/orders')`.
- On error: shake animation + error haptic.
- No "Create Account" UI — admins are provisioned manually in Firebase Console.

### Orders Screen (`/(admin)/orders.tsx`)

- Real-time list of orders using a Firestore `onSnapshot` listener (ordered by `createdAt` desc).
- Display: table label, order type (Shisha / Tea), status badge, relative time.
- Tapping an order navigates to `/(admin)/order/[id]`.
- Filter tabs: All / Pending / Preparing / Ready.
- Pull-to-refresh as a secondary refresh mechanism.
- Status updates via swipe actions (e.g., swipe right to mark as "preparing", left to "cancel").

### Order Detail Screen (`/(admin)/order/[id].tsx`)

- Loads order data from Firestore by ID.
- Displays full order payload (ingredients/composition, strength OR tea/teaware/temperature).
- Status action buttons: **Mark as Preparing**, **Mark as Ready**, **Cancel**.
- This screen is also the deep-link target from push notifications.

---

## Performance Guidelines

Follow the `react-native-best-practices` skill. Key rules:

- Never perform heavy computation on the JS thread. Use `runOnUI` for Reanimated worklets.
- Use `React.memo` for list items and frequently re-rendered components.
- Use `useCallback` and `useMemo` where referential stability matters (e.g., Firestore listener cleanup).
- Avoid anonymous functions in render for gesture handlers.
- Use `FlashList` (from `@shopify/flash-list`) instead of `FlatList` for long scrollable lists (install it: `npx expo install @shopify/flash-list`).
- Lazy-load admin screens — they are not in the critical customer path.
- All Firestore listeners must be unsubscribed on component unmount.

---

## Data Fetching

Follow the `native-data-fetching` skill.

- Use `@tanstack/react-query` for one-time fetches (table lookup, order submission).
- Use Firestore `onSnapshot` for real-time admin order list.
- Always handle loading, error, and empty states in every screen.
- Show skeleton placeholders (animated via Reanimated) during loading, not spinners.

Install React Query: `npx expo install @tanstack/react-query`.

---

## TypeScript Conventions

- Enable `strict: true` in `tsconfig.json` (already present via Expo defaults).
- Define all Firestore document shapes as TypeScript interfaces in `lib/firestore.ts`.
- Use typed `expo-router` link paths (already enabled via `typedRoutes: true` in `app.json`).
- Never use `any`. Use `unknown` and narrow with type guards where necessary.

---

## Error Handling & Edge Cases

- Camera permission denied → show a friendly explanation screen with a "Go to Settings" deep link (`Linking.openSettings()`).
- Invalid QR code (not a known table) → show an inline error with shake animation + error haptic.
- Firestore write failure → show a dismissible error toast, allow retry.
- FCM token registration failure → log the error silently; do not block the admin from using the app.
- Order already cancelled when admin opens detail → show a read-only tombstone view.

---

## Dev Build Requirements

Because this app uses:

- `expo-camera` (camera hardware)
- `expo-notifications` with FCM (push notifications)

…it **cannot be tested in Expo Go**. A development build is required. Follow the `expo-dev-client` skill to build and distribute the dev client.

```bash
# iOS simulator
npx expo run:ios

# Android emulator / device
npx expo run:android
```

---

## Checklist for Each New Screen

Before considering a screen complete, verify:

- [ ] Supports light and dark mode
- [ ] Safe area insets applied
- [ ] Loading state handled (skeleton or spinner)
- [ ] Error state handled with user-facing message
- [ ] Haptic feedback on all interactive elements
- [ ] Animations use Reanimated 4 API (not `Animated`)
- [ ] No inline styles (use `StyleSheet.create`)
- [ ] No `any` types in TypeScript
- [ ] Firestore listeners unsubscribed on unmount
- [ ] Works on both iOS and Android

---

## File Naming Conventions

- Screens: `kebab-case.tsx` (Expo Router convention)
- Components: `kebab-case.tsx`
- Hooks: `use-kebab-case.ts`
- Stores: `kebab-case-store.ts`
- Lib utilities: `kebab-case.ts`
- TypeScript interfaces/types: `PascalCase` inline in the file where they're defined, or exported from `lib/firestore.ts` if shared

---

## Do Not

- Do not use the Expo managed workflow's `Expo.Notifications` from Expo SDK — use `expo-notifications` directly.
- Do not use class components.
- Do not use Redux — use Zustand or React Context for local/global state.
- Do not use `react-navigation` APIs directly — use `expo-router` hooks and `Link` component.
- Do not hardcode Firebase credentials in source files. Use environment config.
- Do not ship the admin panel as a separate app — gate it behind authentication within the same app.
- Do not add web-only workarounds unless the feature explicitly targets web.
