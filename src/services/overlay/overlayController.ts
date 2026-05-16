import { NativeModules, Platform } from "react-native";
import { AutoClickStep } from "../../types/autoclicker";

type NativeOverlayModule = {
  requestOverlayPermission?: () => Promise<boolean>;
  requestAccessibilityPermission?: () => Promise<boolean>;
  showFloatingMenu?: (steps: AutoClickStep[]) => Promise<void>;
  hideFloatingMenu?: () => Promise<void>;
  performClick?: (x: number, y: number) => Promise<void>;
  performSwipe?: (x: number, y: number, endX: number, endY: number) => Promise<void>;
};

const nativeOverlay = NativeModules.AutoClickerOverlay as NativeOverlayModule | undefined;

function unsupported() {
  return new Error(
    "Android overlay and Accessibility execution require a native module. Run expo prebuild or migrate to bare React Native, then implement AutoClickerOverlay.",
  );
}

export const overlayController = {
  async requestPermissions() {
    if (Platform.OS !== "android") {
      return false;
    }

    if (!nativeOverlay?.requestOverlayPermission || !nativeOverlay?.requestAccessibilityPermission) {
      return false;
    }

    const overlayGranted = await nativeOverlay.requestOverlayPermission();
    const accessibilityGranted = await nativeOverlay.requestAccessibilityPermission();
    return overlayGranted && accessibilityGranted;
  },

  async showFloatingMenu(steps: AutoClickStep[]) {
    if (!nativeOverlay?.showFloatingMenu) {
      throw unsupported();
    }

    await nativeOverlay.showFloatingMenu(steps);
  },

  async hideFloatingMenu() {
    if (nativeOverlay?.hideFloatingMenu) {
      await nativeOverlay.hideFloatingMenu();
    }
  },

  async performClick(x: number, y: number) {
    if (!nativeOverlay?.performClick) {
      throw unsupported();
    }

    await nativeOverlay.performClick(x, y);
  },

  async performSwipe(x: number, y: number, endX: number, endY: number) {
    if (!nativeOverlay?.performSwipe) {
      throw unsupported();
    }

    await nativeOverlay.performSwipe(x, y, endX, endY);
  },
};
