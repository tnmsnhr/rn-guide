# React Native cheatsheet

Short notes. One topic per section.

## Contents

- [Setup](#setup)
  - [Create an app](#create-an-app)
  - [Create the native folders](#create-the-native-folders)
- [Navigation](#navigation)
  - [Stack, drawer, and tabs](#stack-drawer-and-tabs)
  - [Navigation methods](#navigation-methods)
  - [Deep linking](#deep-linking)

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

### Navigation methods

Calls that move between screens. `navigate` is the usual one. The others change the history, or send an action that `navigate` cannot name.

| Method | What it does | Use it when |
| --- | --- | --- |
| `navigation.navigate(name, params, options)` | Opens a screen. On a stack, a different name is pushed. If the current screen already has that name, its params are updated and nothing new is pushed | Almost every tap. Home uses `navigate('HotelDetails', { hotelId })`. The tab bar uses `navigate('Saved')` |
| `navigation.navigate(name, params, { pop: true })` | If a screen with that name is already in the stack, pops back to the last one and updates it | You want to return to an existing screen instead of pushing another copy |
| `navigation.navigateDeprecated(name, params)` | Old `navigate` behavior: if that screen is already in the stack, go back to it | Only when you need the behavior from before React Navigation 7. Prefer `navigate` with `{ pop: true }` |
| `navigation.push(name, params)` | Always adds a new copy, even if that screen is already open | Back should return to the previous copy, such as a second hotel opened from the first hotel |
| `navigation.replace(name, params)` | Removes the current screen and puts another in its place. Back skips the removed screen | The current page should not be returned to, such as a form that has already been submitted |
| `navigation.reset({ index, routes })` | Throws away this navigator’s history and sets a new one | The past should be gone, such as logout leaving only a login screen |
| `navigation.goBack()` | Removes the current screen and shows the one underneath | Back buttons. Search, Profile, and Help use this |
| `navigation.pop(count)` | Removes `count` screens from the stack. `pop()` removes one | You want to drop more than one screen at once |
| `navigation.popToTop()` | Removes every screen above the first screen of this stack | Return to the first page of the current stack |
| `navigation.popTo(name, params, options)` | Pops back until that screen is on top. If that screen is not in the stack, it is added | Return to a named screen, or open it if it is missing |
| `navigation.setParams(params)` | Shallow-merges params into the current screen. It does not open another screen | The same screen should show different data, and the old params should stay |
| `navigation.replaceParams(params)` | Replaces the current screen’s params. It does not open another screen | The old params should be dropped |
| `navigation.preload(name, params)` | Renders a stack screen in the background before it is opened | The next screen is heavy and should be ready before the tap |
| `navigation.jumpTo(name, params)` | Switches to an existing tab or drawer screen | Switch tabs or drawer screens without a stack push |
| `navigation.dispatch(action)` | Sends an action object. The calls above are shortcuts for this | The shortcut does not exist, or its types do not include the target |
| `CommonActions.navigate({ name, params })` | The action object for `navigate`. Pass it to `dispatch` | Saved uses `dispatch(CommonActions.navigate({ name: 'Home' }))` to switch to the Home tab |
| `CommonActions.goBack()` | The action object for going back | You are dispatching by hand |
| `CommonActions.reset(...)` | The action object for `reset` | You are dispatching by hand |
| `StackActions.push`, `replace`, `pop`, `popTo`, `popToTop` | Stack action objects for `dispatch` | You need the stack action itself, not the shortcut |
| `TabActions.jumpTo(name, params)` | Tab action object for `dispatch` | You need the tab jump action itself |
| `DrawerActions.jumpTo(name, params)` | Drawer action object for `dispatch` | You need the drawer jump action itself |
| `navigation.openDrawer()` or `DrawerActions.openDrawer()` | Opens the side menu. This is not a screen | Home is not the drawer navigator, so it uses `navigation.dispatch(DrawerActions.openDrawer())` |
| `navigation.closeDrawer()` or `DrawerActions.closeDrawer()` | Closes the side menu | The drawer menu closes itself before it navigates |
| `navigation.toggleDrawer()` or `DrawerActions.toggleDrawer()` | Opens the menu if it is closed, and closes it if it is open | One button should do both |
| `navigation.getParent()?.navigate(name)` | Asks the parent navigator to open a screen | The drawer does this for Profile, Help, Language, and Referral |
| `navigation.navigate('Tabs', { screen: 'Saved' })` | Opens a nested screen by naming the path down | A parent needs to select a child screen, such as the drawer switching to the Saved tab |

`navigate` asks the nearest navigator first. If that navigator does not own the route, the action goes to the parent. Home can call `navigate('HotelDetails')` even though `HotelDetails` is on the stack above the tabs.

`push`, `replace`, `pop`, `popTo`, and `popToTop` belong to a stack. `jumpTo` belongs to tabs and the drawer. The drawer opens with `DrawerActions` when the caller is not the drawer itself, then navigates to a screen. These notes match the React Navigation packages installed in this project.

```tsx
navigation.navigate('HotelDetails', { hotelId })
navigation.push('HotelDetails', { hotelId })
navigation.replace('BookingDetails', { bookingId })
navigation.goBack()
navigation.getParent()?.navigate('Profile')
navigation.dispatch(DrawerActions.openDrawer())
navigation.dispatch(CommonActions.navigate({ name: 'Home' }))
```

In React Navigation 7, `navigate` does not go back to a screen of the same name that is already lower in the stack. It pushes a new one. It reuses a screen only when that screen is the current one, when `{ pop: true }` is passed, or when `getId` matches an existing screen. `push` always adds another copy. A route the current navigator does not own has to live on a parent, or the call does nothing.

```mermaid
flowchart TD
  tap["Need to change the screen"]
  kind{"What should happen to the history?"}
  go["navigate: push the screen, or update it if it is already current"]
  copy["push: add another copy"]
  swap["replace: current screen leaves the history"]
  wipe["reset: replace this navigator's history"]
  back["goBack, pop, popTo, popToTop: return to an earlier screen"]
  menu["dispatch DrawerActions: open or close the menu"]
  tap --> kind
  kind -->|"normal open"| go
  kind -->|"keep the current copy"| copy
  kind -->|"do not return here"| swap
  kind -->|"clear the past"| wipe
  kind -->|"go backward"| back
  kind -->|"side menu"| menu
```

### Deep linking

A URL opens the app on one screen. The scheme chooses the app. React Navigation chooses the screen from the path.

`expo-linking` is not required for this standalone setup. `NavigationContainer` reads the URL through React Native `Linking` when it receives `linking`.

#### Steps

1. Add `"scheme": "marigold"` in `app.json`.
2. Run `npx expo prebuild`, then `npx expo run:ios`.
3. Confirm `marigold` in `ios/Marigold/Info.plist`, under `CFBundleURLSchemes`.
4. Open `marigold://hotel/palm-house`. The app opens. Before the linking config, the screen stays where it was.
5. Add `src/navigation/linking.ts` and pass it as `linking={linking}` on `NavigationContainer`.
6. Open the same URL again. The hotel screen opens.

#### Scheme

**What it does.** `"scheme": "marigold"` names the URL prefix this app claims. A link such as `marigold://hotel/palm-house` is then addressed to Marigold.

**Why it is required.** iOS and Android open an app for a custom URL only if that app has registered the scheme. Before this step, `app.json` had no scheme. The generated iOS file `ios/Marigold/Info.plist` registered only `com.anonymous.rnapppractice`, which Expo uses when `scheme` is missing: the bundle identifier. Android’s `AndroidManifest.xml` had no custom-scheme intent filter, so an Android link had nothing to match until the scheme was generated.

**Under the hood.** `scheme` is build-time config. Expo’s SDK 58 docs say it has no effect in Expo Go. Changing `app.json` does not change the installed app. The scheme has to be written into the native project by `prebuild`. A JavaScript reload does not write it.

Now `app.json` has `"scheme": "marigold"`. `Info.plist` registers `marigold` and `com.anonymous.rnapppractice`. `AndroidManifest.xml` has an intent filter for `marigold`. `/ios` is gitignored, so `Info.plist` can be missing from the file tree.

#### Config

The object is typed as `LinkingOptions<RootStackParamList>`, so the keys under `screens` are root-stack names.

```ts
import { LinkingOptions } from "@react-navigation/native";
import { RootStackParamList } from "./types";

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["marigold://"],
  config: {
    initialRouteName: "Main",
    screens: {
      Main: {
        screens: {
          Tabs: {
            screens: {
              Home: "home",
              Bookings: "bookings",
              Saved: "saved",
            },
          },
        },
      },
      Search: "search",
      Results: "results",
      HotelDetails: "hotel/:hotelId",
      BookingDetails: "booking/:bookingId",
      Profile: "profile",
      Help: "help",
      Language: "language",
      Referral: "referral",
    },
  },
};
```

```tsx
<NavigationContainer theme={navTheme} linking={linking}>
```

| Part | How it is written |
| --- | --- |
| `prefixes` | `["marigold://"]`. This is the start of a URL the config accepts. React Navigation strips it and matches the rest. |
| `screens` | Copies the navigator tree. A key is the screen name. The value is the path, or another `screens` object when that screen holds a navigator. |
| `Main` and `Tabs` | Each holds a navigator, so each has `screens` and no path. They add no URL segment. |
| A string path | `Home: "home"`, `Saved: "saved"`, `Profile: "profile"`. The path is the string, not the screen name. |
| A `:param` | `HotelDetails: "hotel/:hotelId"` matches `hotel/palm-house` and sets `hotelId` to `palm-house`. `booking/:bookingId` does the same for `bookingId`. |
| `initialRouteName` | `"Main"` on the root config. A path that opens another stack screen keeps `Main` underneath, so Back returns to the tabs. |
| `linking` | Passed to `NavigationContainer`. That is what turns this map on. |

`prefixes` is stripped first. `marigold://hotel/palm-house` becomes `hotel/palm-house`. `:hotelId` becomes `route.params.hotelId`.

| URL | Opens | Tab bar |
| --- | --- | --- |
| `marigold://home` | Home tab | stays |
| `marigold://bookings` | Bookings tab | stays |
| `marigold://saved` | Saved tab | stays |
| `marigold://hotel/palm-house` | HotelDetails, `hotelId` is `palm-house` | hidden |
| `marigold://booking/b-goa` | BookingDetails, `bookingId` is `b-goa` | hidden |
| `marigold://profile` | Profile | hidden |

#### Try it

```bash
npx uri-scheme open marigold://hotel/palm-house --ios
xcrun simctl openurl booted "marigold://hotel/palm-house"
```

#### Pitfalls

- The scheme has no effect in Expo Go. Expo Go uses `exp://` and `/--/` before the path.
- A screen left out of `screens` has no URL.
- The names must match the navigators: `Main`, `Tabs`, `Home`, `Bookings`, `Saved`.

```mermaid
flowchart TD
  url["marigold://hotel/palm-house"]
  scheme["Info.plist has marigold: app opens"]
  map{"linking config matches the path?"}
  hotel["hotel/:hotelId opens HotelDetails"]
  stay["No match: app opens, screen stays"]
  url --> scheme --> map
  map -->|"yes"| hotel
  map -->|"no config or unknown path"| stay
```
