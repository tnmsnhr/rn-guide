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

A navigator holds screens and draws the controls that belong to them. The parent stays mounted and draws those controls over the child. A screen pushed beside the parent covers the parent, and the controls go with it.

| Type | What it does | What you see |
| --- | --- | --- |
| Stack | Keeps a history. Push puts a page in front. Back pops it | The page on top. This app hides the header |
| Tabs | Switches between peer screens. A switch does not add history | The bottom bar, drawn by the tabs |
| Drawer | Slides a menu over its child | The menu, only while it is open |

This app, in `src/navigation/RootNavigator.tsx`:

```text
Stack
  Main
    Drawer
      Tabs
        Home
        Bookings
        Saved
  Search, Results, HotelDetails, BookingDetails
  Profile, Help, Language, Referral
```

```mermaid
flowchart TB
  stack["Root stack"]
  main["Main"]
  drawer["Drawer"]
  tabs["Tabs, draws the bottom bar"]
  home["Home"]
  bookings["Bookings"]
  saved["Saved"]
  search["Search"]
  results["Results"]
  hotel["HotelDetails"]
  booking["BookingDetails"]
  profile["Profile"]
  help["Help"]
  language["Language"]
  referral["Referral"]

  stack --> main
  main --> drawer
  drawer --> tabs
  tabs --> home
  tabs --> bookings
  tabs --> saved
  stack --> search
  stack --> results
  stack --> hotel
  stack --> booking
  stack --> profile
  stack --> help
  stack --> language
  stack --> referral
```

`Main` is one box. Everything drawn inside that box can show the bottom bar. The screens listed beside `Main` are separate stack screens. Opening one of those puts it in front of the whole `Main` box.

Home, bar visible:

```mermaid
flowchart TB
  subgraph homeScreen [Screen]
    homePage["Home: hotel cards"]
    homeBar["Bottom bar: Home, Bookings, Saved"]
  end
  homeStack["Stack is showing Main"]
  homeTabs["Tabs are showing Home"]
  homePage --> homeBar
  homeBar --> homeStack
  homeStack --> homeTabs
```

Tap Bookings, bar stays:

```mermaid
flowchart TB
  subgraph bookingsScreen [Screen]
    bookingsPage["Bookings: upcoming and past"]
    bookingsBar["Bottom bar: Home, Bookings, Saved"]
  end
  bookingsStack["Stack is still showing Main"]
  bookingsTabs["Tabs switched to Bookings"]
  bookingsPage --> bookingsBar
  bookingsBar --> bookingsStack
  bookingsStack --> bookingsTabs
```

Tap a hotel, bar hidden:

```mermaid
flowchart TB
  subgraph hotelScreen [Screen]
    hotelPage["HotelDetails: Palm House"]
    hotelBar["Bottom bar is hidden"]
  end
  hotelStack["Stack put HotelDetails in front of Main"]
  hotelUnder["Main is underneath, hidden, and the bar is hidden with it"]
  hotelPage --> hotelBar
  hotelBar --> hotelStack
  hotelStack --> hotelUnder
```

Back from the hotel:

```mermaid
flowchart TB
  subgraph backScreen [Screen]
    backPage["Home: hotel cards"]
    backBar["Bottom bar: Home, Bookings, Saved"]
  end
  backStack["HotelDetails removed"]
  backMain["Main is in front again"]
  backPage --> backBar
  backBar --> backStack
  backStack --> backMain
```

Drawer open on Home:

```mermaid
flowchart LR
  subgraph drawerScreen [Screen]
    menu["Drawer: Maya, Help, Language, Referral"]
    homeSide["Home"]
    drawerBar["Bottom bar still visible"]
  end
  menu --- homeSide
  homeSide --> drawerBar
  drawerNote["Drawer slides over Main. Tabs are still there"]
  drawerBar --> drawerNote
```

Profile from the drawer, bar hidden:

```mermaid
flowchart TB
  subgraph profileScreen [Screen]
    profilePage["Profile: Maya Kapoor, phone, email, date of birth"]
    profileBar["Bottom bar is hidden"]
  end
  profileStack["Profile is a stack screen next to Main, same as the hotel"]
  profilePage --> profileBar
  profileBar --> profileStack
```

Search, Results, Booking details, Help, Language, and Referral behave like the hotel diagram: they cover `Main`, so the bar is gone until Back.

`Main` is one stack screen. Inside it sit the drawer, the tabs, and whichever tab is selected. The bottom bar belongs to the tabs, so it is part of `Main`.

Example: tap Bookings. The tabs switch from Home to Bookings. Both are screens of the tabs, so `Main` stays on screen and the bar stays. This is not a push. Back does not return to Home.

Example: on Home, tap a hotel. Home calls `navigate('HotelDetails', { hotelId })`. The tabs have no screen named `HotelDetails`, so the call goes up to the stack. The stack puts `HotelDetails` in front of `Main`. The hotel page fills the screen. `Main` is still there, underneath, but hidden. The bar is hidden with it. Tap Back and `HotelDetails` is removed, so `Main` and the bar show again.

Example: open the drawer and tap Profile. The menu calls `getParent()?.navigate('Profile')`. `Profile` is also a screen of the stack, next to `Main`, so it covers `Main` the same way the hotel does. The bar goes away. Back returns to `Main`.

```mermaid
flowchart TD
  home["Home is showing. Bar is visible"]
  bookings["Tap Bookings"]
  still["Tabs switch the page. Bar stays"]
  hotel["Tap a hotel: navigate HotelDetails"]
  cover["Stack puts HotelDetails in front of Main. Bar is hidden with Main"]
  back["Tap Back"]
  again["HotelDetails is removed. Main and the bar show again"]
  home --> bookings --> still
  home --> hotel --> cover --> back --> again
```

Nesting is which type wraps the other. Home looks the same in every order. The difference shows on the page you open next.

| Nesting | Page inside the tabs | Page on a stack that wraps the tabs |
| --- | --- | --- |
| Stack wraps drawer wraps tabs. This app. Hotel is on the stack | Bar stays | Bar and menu go |
| Drawer wraps that same stack. Hotel stays on the stack | Bar stays | Bar still goes. The menu is outside, but the stack takes the left-edge swipe, so it looks unchanged |
| Drawer wraps tabs. Each tab has its own stack. Hotel is inside that stack | Bar stays. Each tab keeps its own history | Not this case. The hotel never leaves the tabs |
| Outer stack wraps the drawer. Hotel stays inside the tabs. Profile and Search sit on the outer stack | Bar stays on the hotel | Bar and menu go on Profile and Search. Back returns to the tabs |

The bar follows the tabs. The menu follows the drawer. Moving only the drawer does not hide or show the bar.

`navigate` asks the nearest navigator first. If that navigator does not own the route, the action goes to the parent.

```tsx
navigation.navigate('HotelDetails', { hotelId })       // bubbles to the stack, bar goes
navigation.getParent()?.navigate('Profile')            // drawer menu → parent stack
navigation.navigate('Tabs', { screen: 'Saved' })       // drawer → Saved tab, bar stays
```

`navigate('Profile')` on the drawer does nothing. The drawer has no Profile route. `getParent()?.navigate('Saved')` does nothing. Saved is a tab, not a stack screen.

Steps followed:

1. Stack outside, drawer as its `Main` screen, tabs as the drawer's `Tabs` screen.
2. Home, Bookings, and Saved stay tab screens, so the bar stays there.
3. Search, hotel, booking, and the drawer pages are stack screens, so they cover `Main`.
4. From a tab, `navigate` to a stack screen. The action bubbles up until the stack handles it.
5. From the drawer, the menu calls the parent stack. Saved is a tab, so the drawer switches tabs instead.
