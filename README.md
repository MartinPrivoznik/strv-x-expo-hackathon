# Tearoom Orders App

An [Expo](https://expo.dev) project (created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app)) that simulates a self-service ordering experience for a tearoom / shisha lounge.

The app is split into three main user flows:

- **Access Screen** – QR-based table identification, hidden admin login, and the homepage hub
- **Shisha Screen** – build a custom shisha bowl, set strength, confirm order
- **Tea Screen** – choose a preparation method, pick a tea, configure teaware and temperature, confirm order
- **Admin Panel** – real-time order list with live push notifications for new orders, order detail and status management

All screens share a consistent visual language. The Access Screen is the entry point that links the digital session to a real-world table and routes users into the ordering flows.

---

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in:

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go) (limited sandbox)

You can start developing by editing files inside the **`app`** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

### Reset to a fresh project

```bash
npm run reset-project
```

This moves the starter code to **`app-example`** and creates a blank **`app`** directory.

---

Key tech: Expo SDK 54, Expo Router 6, React 19, React Native 0.81, Reanimated 4, Gesture Handler, Firebase (Firestore, Auth, Cloud Messaging), expo-notifications.

---

## Access Screen

The Access Screen is the entry point of the app. It aligns each user session with a specific table in the venue, routes customers into the ordering experience, and provides a hidden authentication path for staff.

It is designed to be lightweight, fast, and intuitive while supporting real usage in a tea house or shisha lounge.

### Purpose

- Identify the user's physical table via QR code
- Connect the user session to a specific location within the venue
- Provide seamless entry into the ordering experience
- Enable admin access for staff through a hidden login flow

This replaces traditional table-service coordination with a **digital, self-service entry point**.

### Flow

#### 1. QR Code Entry (customer flow)

When the app is opened, users are prompted to scan a QR code located on their table.

- Primary screen displays:
  - Instruction: **"Scan the QR code on your table"**
  - Camera preview (auto-open preferred)
  - Optional fallback button: **"Open Camera"**
- QR code encodes:
  - Table ID
  - Optionally location or session data
- On successful scan:
  - User is assigned to a specific table
  - App transitions to the homepage

This step links the **digital session to a real-world table**.

#### 2. Admin Access (hidden entry)

A secondary access path is available for staff.

- Entry point: small **info icon** in the bottom-right corner of the screen
- On tap: opens a minimal menu with an **"Admin Login"** option
- Authentication: username + password (optionally backed by Firebase)
- Purpose: gate access to admin-only features (not part of the customer flow)

This keeps staff tools accessible but unobtrusive.

#### 3. Homepage (post-scan hub)

After scanning the QR code, users land on the main hub.

- Business presentation: name, branding, or short description
- Entry points to core features:
  - Shisha ordering (Shisha Screen)
  - Tea ordering (Tea Screen)
- Clean, welcoming layout with cards or buttons for navigation

This acts as the **main hub of the app experience**.

### Key features

- QR-based table identification
- Automatic session-to-table mapping
- Seamless transition into ordering flow
- Hidden admin login for staff access
- Simple, mobile-first onboarding

### Technical notes

- QR scanning can be implemented using Expo Camera APIs
- Table identification is handled via encoded QR data
- Admin authentication can be implemented using Firebase Auth
- Data are stored in Firebase Firestore

---

## Shisha Screen

The Shisha Screen is the core flow for building and finalizing a custom shisha order through an interactive, visual experience that mirrors a real lounge ordering process.

### Purpose

Let users:

- Build a custom shisha flavor mix
- Understand the composition of their bowl
- Adjust strength (heat level) before ordering
- Confirm their order in a clear, satisfying way

### Flow

#### 1. Build Your Bowl

Users select ingredients (fruits, mint, ice) to create their custom mix.

- Each selection adds to the bowl visually and logically
- A live counter shows the composition (e.g. Apple 30%, Mint 10%)
- Users can undo their last action
- Progress is tracked until the bowl is full (100%)

This is the **core customization interface**.

#### 2. Heat & Strength Selection

Once the bowl is complete, users define how strong the shisha should be.

- Slider control, range **1–10**
- Animated smoke reflects strength in real time
  - Lower values → light smoke
  - Higher values → dense smoke

This simulates the **Heat Management System (HMS)** and previews the experience.

#### 3. Order Confirmation

- Confirmation screen indicates the order is being prepared
- Optional summary of selected flavor mix and chosen strength
- Option to restart and create a new bowl

### Key features

- Interactive ingredient selection with animated feedback
- Real-time composition tracking per ingredient
- Undo functionality
- Visual strength simulation via smoke animation
- Step-based flow without complex navigation
- Lightweight, mobile-first design

---

## Tea Screen

The Tea Screen offers a more refined, ritual-based ordering experience that complements the Shisha Screen while sharing its visual style and interaction model.

### Purpose

- Let users choose how their tea is prepared
- Guide them through tea type and setup selection
- Simulate authentic tea-serving rituals digitally
- Provide a smooth, intuitive ordering experience

### Flow

#### 1. Preparation Selection

Users choose how their tea will be prepared:

- **Gong Fu** – traditional Chinese preparation using a tea tray ("tea sea"), focused on precision
- **Single Brew** – simple preparation, steeped once and served directly

This step defines the depth of the experience.

#### 2. Tea Selection (Gong Fu flow)

If **Gong Fu** is selected, users proceed to a detailed tea selection interface.

- Tea groups displayed similar to ingredient panels:
  - Green Teas
  - Pu-erh Teas
  - Oolong Teas
- Each group contains a curated list of teas
- Tap/hover shows a short description
- Once a tea is selected: tea options disappear and a teaware setup appears on the tea tray

This is the **core selection experience**.

#### 3. Tea Preparation Setup

After selecting a tea, users configure how it will be prepared.

- A teapot appears on the tea tray:
  - Gong Fu → traditional Yixing-style teapot
  - Single Brew → glass teapot (0.6L)
- Tea leaves are placed into a small dish next to the teapot
- Leaves are animated similarly to ingredient drops in the Shisha Screen
- Undo option to return to tea selection

#### 4. Teaware & Temperature Selection

Customize the serving setup further.

- **Teaware:**
  - Glass set (modern, transparent)
  - Clay set (traditional, minimal)
  - Decorated set (ornamental, Chinese-style)
- **Water temperature:** slider control, **60°C – 100°C**
  - Default depends on tea type:
    - Green teas → lower (~60°C)
    - Oolong / Pu-erh → higher

#### 5. Order Confirmation

- All selected elements appear on the tea tray
- Order button becomes active
- On confirmation: success screen (shared with the Shisha Screen) with tea-specific messaging
- Options: continue to shisha ordering, or finish completely

### Single Brew variation

Same overall structure with simplified visuals:

- Glass teapot instead of traditional Gong Fu setup
- Same tea selection and customization logic
- Reduced complexity, faster path

### Key features

- Dual preparation methods (traditional vs simple)
- Interactive tea selection with contextual descriptions
- Visual simulation of tea preparation setup
- Configurable teaware and temperature
- Reusable success flow integrated with the Shisha Screen
- Consistent design language across both screens

---

## Product thinking

The app is designed as a real feature for hospitality businesses (tea houses, shisha lounges, specialty beverage venues), not a game. Across all screens it aims to:

- Tie orders to specific tables to eliminate routing confusion
- Separate customer and admin experiences cleanly
- Reduce friction in ordering
- Improve customer engagement
- Make customization intuitive and visual
- Educate users about preparation styles
- Bridge tradition with modern UX
- Alert staff instantly via push notifications when new orders arrive

---

## Admin Panel

The Admin Panel is accessible only to authenticated staff members via a hidden entry point on the Access Screen.

### Features

- Real-time order list with live Firestore updates
- Filter by status: All / Pending / Preparing / Ready
- Swipe actions to update order status
- Order detail view with full order payload
- Push notification delivery for every new order

### Push Notifications

When a customer submits an order, every admin who is currently logged in receives a push notification (Firebase Cloud Messaging via `expo-notifications`). Tapping the notification opens the order detail screen directly.

- **Android:** delivered via FCM with high priority and a dedicated notification channel
- **iOS:** delivered via APNs with sound and badge
- FCM tokens are stored per admin in Firestore and cleaned up on logout
- A Firebase Cloud Function triggers on new `orders` documents and fans out to all registered admin tokens

> A development build (`expo-dev-client`) is required to test push notifications. Expo Go does not support FCM.

---

## Learn more

- [Expo documentation](https://docs.expo.dev/) – fundamentals and [guides](https://docs.expo.dev/guides)
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/) – step-by-step Android, iOS, web

## Community

- [Expo on GitHub](https://github.com/expo/expo)
- [Discord community](https://chat.expo.dev)
