# AutoClicker

React Native + Expo TypeScript app for local-device click and swipe automation scripts.

## Storage Model

This app is offline-first and does not require a backend, API server, localhost, or database server for script data.

All scripts are saved on the device with AsyncStorage through:

```text
src/services/storage/deviceStorage.ts
src/services/storage/scriptStorage.ts
```

Storage key:

```text
AUTO_CLICKER_SCRIPTS_V1
```

## Implemented BRD Structure

- Home screen lists all locally saved scripts.
- Tap a script to open it in the Floating Menu flow.
- Long press a script to Rename or Delete with confirmation.
- Add Script opens an empty Floating Menu session.
- Floating Menu supports Add Click, Add Swipe, Delete Last Step, Save, Exit, and Collapse/Expand.
- Step Detail captures delay in milliseconds and Random Delay +5%.
- Save Script screen captures name, loop mode, loop count or duration, interval in milliseconds, and interval random +5%.
- Execution engine processes steps sequentially and applies random delay rules.

## Project Structure

```text
src/
  components/       Shared UI controls
  navigation/       React Navigation stack
  screens/Home      Script list, rename, delete
  screens/FloatingMenu
                    Floating controls and step creation
  screens/SaveScript
                    Loop configuration and local save
  services/storage  Device-only AsyncStorage persistence
  services/execution
                    Sequential execution engine
  services/overlay  Native overlay/accessibility bridge boundary
  theme             Colors, spacing, typography
  types             BRD data contracts
  utils             IDs and delay helpers
```

## Run In Development

Development builds may connect to Metro on port 8081. That is a React Native development server, not an app backend.

```bash
npm run start
npm run android
```

## Build APK For Device Testing

Use a release APK when you want the app to run without Metro/local dev server:

```bash
npm run build:android:release
```

Output:

```text
android/app/build/outputs/apk/release/app-release.apk
```

A debug APK can show "Could not connect to development server" unless Metro is running or the JS bundle is embedded.

## Native Android Requirement

True floating overlay above other apps and real click/swipe execution require Android native code. See `docs/native/ANDROID_NATIVE_BRIDGE.md` for the module boundary already expected by the app.