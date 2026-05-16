# Android Native Bridge

The BRD requires two Android capabilities that cannot be completed in pure Expo managed JavaScript:

- Draw a floating menu over other apps with `SYSTEM_ALERT_WINDOW`.
- Execute real click and swipe gestures through an `AccessibilityService`.

The JavaScript app already calls a native module named `AutoClickerOverlay`
from `src/services/overlay/overlayController.ts`.

## Required native API

Implement this module after running `npx expo prebuild` or migrating to bare React Native:

```ts
type AutoClickerOverlay = {
  requestOverlayPermission(): Promise<boolean>;
  requestAccessibilityPermission(): Promise<boolean>;
  showFloatingMenu(steps: AutoClickStep[]): Promise<void>;
  hideFloatingMenu(): Promise<void>;
  performClick(x: number, y: number): Promise<void>;
  performSwipe(x: number, y: number, endX: number, endY: number): Promise<void>;
};
```

## Execution rules

- Click and swipe are executed in the order of `steps`.
- Delay uses `Base + Random(0, 0.05 * Base)` when random mode is enabled.
- Loop interval uses the same 5% random formula when enabled.
- Stop immediately when the loop count is reached, duration expires, or the user presses Stop.
