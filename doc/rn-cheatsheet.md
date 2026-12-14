# React Native cheatsheet

Short notes. One topic per section.

## Contents

- [Setup](#setup)
  - [Create an app](#create-an-app)
  - [Create the native folders](#create-the-native-folders)
- [Navigation](#navigation)
  - [Stack, drawer, and tabs](#stack-drawer-and-tabs)

## Setup

### Create an app

Two ways. This project used Expo.

| | Command | `ios/` and `android/` |
| --- | --- | --- |
| Expo | `npx create-expo-app@latest MyApp` | Not created yet |
| Expo, TypeScript blank | `npx create-expo-app@latest MyApp --template blank-typescript` | Not created yet |
| React Native CLI | `npx @react-native-community/cli@latest init MyApp` | Created immediately |

Then:

```bash
cd MyApp
npm start          # Metro
npm run ios        # iOS Simulator, Expo Go
npm run android    # Android emulator
```

Needs Node.js LTS. iOS Simulator needs Xcode on a Mac. Android needs Android Studio.

### Create the native folders

Expo skips `ios/` and `android/` on purpose. Generate them when you want a native project:

```bash
npx expo prebuild
```

That writes both folders from `app.json`. Run it again with `--clean` to regenerate them. Hand-edits inside those folders are wiped by `--clean`. Change native config in `app.json` instead.

These commands also generate the missing folder, then build:

```bash
npx expo run:ios
npx expo run:android
```

You do not need the folders to run in Expo Go (`npm run ios` / `npm run android`).

## Navigation

### Stack, drawer, and tabs

A navigator draws its own controls only while it is still on screen. A child screen keeps those controls. A screen pushed on an outer stack covers them.

This app, in `src/navigation/RootNavigator.tsx`:

```text
Stack
  Main → Drawer → Tabs → Home | Bookings | Saved
  Search, Results, HotelDetails, BookingDetails
  Profile, Help, Language, Referral
```

| Navigator | Draws | In this app |
| --- | --- | --- |
| Stack | One screen, plus Back | Outside. First screen is `Main` |
| Drawer | Side menu | The `Main` screen. Its only screen is `Tabs` |
| Tabs | Bottom bar | Inside the drawer. Home, Bookings, Saved |

Order is which navigator wraps the other. Home looks the same in every order. Open a pushed page to see the difference. A control stays when its navigator is still outside that page. It disappears when the page is pushed on a stack that wraps that navigator.

| Change | Hotel | Profile, Search |
| --- | --- | --- |
| Stack wraps drawer wraps tabs. Hotel is on the stack. This app. | Bar and menu go | Bar and menu go |
| Drawer wraps that stack. Hotel stays on the stack. | Bar still goes. The menu is outside, but the stack takes the left-edge swipe, so it looks unchanged | Same as the hotel |
| Drawer wraps tabs, and each tab has its own stack. Hotel is inside the tab stack. | Bar stays. Menu can open | Bar stays, until those pages are moved to an outer stack |
| Outer stack wraps the drawer. Hotel stays inside the tabs. Profile and Search move to the outer stack. | Bar stays | Bar and menu go. Back returns to the tabs |

Moving only the drawer does not hide or show the bar. The bar follows the tabs. The menu follows the drawer.

Steps:

1. Stack outside, drawer as its `Main` screen, tabs as the drawer's `Tabs` screen.
2. Home, Bookings, and Saved stay tab screens, so the bar stays there.
3. Search, hotel, booking, and the drawer pages are stack screens, so they cover `Main`. The bar and the menu go away. Back returns to `Main`.
4. From a tab, `navigate` to a stack screen. The action bubbles up until the stack handles it.
5. From the drawer, the menu calls the parent stack. Saved is a tab, so the drawer switches tabs instead.

```tsx
navigation.navigate('HotelDetails', { hotelId })       // stack push, bar goes
navigation.getParent()?.navigate('Profile')            // drawer menu → stack
navigation.navigate('Tabs', { screen: 'Saved' })       // drawer → Saved tab, bar stays
```

`navigate('Profile')` on the drawer does nothing. The drawer has no Profile route. `getParent()?.navigate('Saved')` does nothing. Saved is a tab, not a stack screen.

```mermaid
flowchart TD
  onStack["Register the page on a stack that wraps the tabs"]
  gone["Tabs unmount: bottom bar goes"]
  inTabs["Register the page inside the tab stack"]
  stays["Tabs stay mounted: bottom bar stays"]
  onStack --> gone
  inTabs --> stays
```
