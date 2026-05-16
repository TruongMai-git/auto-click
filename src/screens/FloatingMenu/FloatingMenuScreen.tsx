import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useMemo, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../components/common/PrimaryButton";
import { TextField } from "../../components/common/TextField";
import { ToggleRow } from "../../components/common/ToggleRow";
import { overlayController } from "../../services/overlay/overlayController";
import { scriptStorage } from "../../services/storage/scriptStorage";
import { colors, radius, spacing, typography } from "../../theme";
import { AutoClickScript, AutoClickStep, StepType } from "../../types/autoclicker";
import { RootStackParamList } from "../../types/navigation";
import { createId } from "../../utils/ids";

type Props = NativeStackScreenProps<RootStackParamList, "FloatingMenu">;

type StepForm = {
  type: StepType;
  x: string;
  y: string;
  endX: string;
  endY: string;
  delayMs: string;
  randomDelay: boolean;
};

const defaultClickForm: StepForm = {
  type: "click",
  x: "0",
  y: "0",
  endX: "0",
  endY: "0",
  delayMs: "1000",
  randomDelay: false,
};

export function FloatingMenuScreen({ navigation, route }: Props) {
  const [sourceScript, setSourceScript] = useState<AutoClickScript | null>(null);
  const [steps, setSteps] = useState<AutoClickStep[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const [stepModalVisible, setStepModalVisible] = useState(false);
  const [stepForm, setStepForm] = useState<StepForm>(defaultClickForm);

  useEffect(() => {
    const scriptId = route.params?.scriptId;

    if (!scriptId) {
      return;
    }

    void scriptStorage.getById(scriptId).then((script) => {
      if (script) {
        setSourceScript(script);
        setSteps(script.steps);
      }
    });
  }, [route.params?.scriptId]);

  const summary = useMemo(() => `${steps.length} step${steps.length === 1 ? "" : "s"}`, [steps.length]);

  const openStepModal = (type: StepType) => {
    setStepForm({ ...defaultClickForm, type, endX: type === "swipe" ? "200" : "0", endY: type === "swipe" ? "200" : "0" });
    setStepModalVisible(true);
  };

  const addStep = () => {
    const x = Number(stepForm.x);
    const y = Number(stepForm.y);
    const endX = Number(stepForm.endX);
    const endY = Number(stepForm.endY);
    const delay = Number(stepForm.delayMs);

    if ([x, y, delay].some((value) => Number.isNaN(value)) || delay < 0) {
      Alert.alert("Invalid step", "Coordinates and delay must be valid numbers.");
      return;
    }

    if (stepForm.type === "swipe" && [endX, endY].some((value) => Number.isNaN(value))) {
      Alert.alert("Invalid swipe", "End coordinates must be valid numbers.");
      return;
    }

    const nextStep: AutoClickStep = {
      id: createId("step"),
      step_type: stepForm.type,
      coordinates: {
        x,
        y,
        ...(stepForm.type === "swipe" ? { end_x: endX, end_y: endY } : {}),
      },
      delay_ms: Math.floor(delay),
      is_delay_random: stepForm.randomDelay,
    };

    setSteps((current) => [...current, nextStep]);
    setStepModalVisible(false);
  };

  const removeLastStep = () => {
    setSteps((current) => current.slice(0, -1));
  };

  const save = () => {
    navigation.navigate("SaveScript", {
      scriptId: sourceScript?.script_id,
      name: sourceScript?.name,
      steps,
    });
  };

  const requestNativeOverlay = async () => {
    const granted = await overlayController.requestPermissions();
    Alert.alert(
      granted ? "Permissions ready" : "Native bridge required",
      granted
        ? "Overlay and Accessibility permissions are available."
        : "This Expo scaffold shows the floating menu inside the app. True system overlay and Accessibility click/swipe need the Android native module described in the README.",
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Floating Menu</Text>
        <Text style={styles.subtitle}>{summary}. Tap Save to configure loop settings.</Text>

        <View style={[styles.menu, collapsed && styles.menuCollapsed]}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>{collapsed ? "Menu" : "AutoClicker Controls"}</Text>
            <Pressable onPress={() => setCollapsed((value) => !value)} style={styles.iconButton}>
              <Text style={styles.iconText}>{collapsed ? "v" : "^"}</Text>
            </Pressable>
          </View>

          {!collapsed && (
            <View style={styles.grid}>
              <PrimaryButton label="+ Click" onPress={() => openStepModal("click")} />
              <PrimaryButton label="Swipe" variant="secondary" onPress={() => openStepModal("swipe")} />
              <PrimaryButton label="- Step" variant="ghost" onPress={removeLastStep} disabled={steps.length === 0} />
              <PrimaryButton label="Save" onPress={save} disabled={steps.length === 0} />
              <PrimaryButton label="Native" variant="ghost" onPress={requestNativeOverlay} />
              <PrimaryButton label="Exit" variant="danger" onPress={() => navigation.navigate("Home")} />
            </View>
          )}
        </View>

        <View style={styles.stepsSection}>
          <Text style={styles.sectionTitle}>Steps</Text>
          {steps.length === 0 ? (
            <Text style={styles.emptyText}>No click or swipe steps added.</Text>
          ) : (
            steps.map((step, index) => (
              <View key={step.id} style={styles.stepCard}>
                <Text style={styles.stepTitle}>Step {index + 1}: {step.step_type.toUpperCase()}</Text>
                <Text style={styles.stepMeta}>Delay: {step.delay_ms} ms{step.is_delay_random ? " + random 5%" : ""}</Text>
                <Text style={styles.stepMeta}>
                  Start: ({step.coordinates.x}, {step.coordinates.y})
                  {step.step_type === "swipe" ? ` -> (${step.coordinates.end_x}, ${step.coordinates.end_y})` : ""}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal transparent visible={stepModalVisible} animationType="slide" onRequestClose={() => setStepModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{stepForm.type === "click" ? "Add Click" : "Add Swipe"}</Text>
            <View style={styles.rowInputs}>
              <TextField label="X" value={stepForm.x} keyboardType="numeric" onChangeText={(x) => setStepForm((form) => ({ ...form, x }))} />
              <TextField label="Y" value={stepForm.y} keyboardType="numeric" onChangeText={(y) => setStepForm((form) => ({ ...form, y }))} />
            </View>
            {stepForm.type === "swipe" && (
              <View style={styles.rowInputs}>
                <TextField label="End X" value={stepForm.endX} keyboardType="numeric" onChangeText={(endX) => setStepForm((form) => ({ ...form, endX }))} />
                <TextField label="End Y" value={stepForm.endY} keyboardType="numeric" onChangeText={(endY) => setStepForm((form) => ({ ...form, endY }))} />
              </View>
            )}
            <TextField label="Delay T (ms)" value={stepForm.delayMs} keyboardType="numeric" onChangeText={(delayMs) => setStepForm((form) => ({ ...form, delayMs }))} />
            <ToggleRow label="Random Delay +5%" value={stepForm.randomDelay} onValueChange={(randomDelay) => setStepForm((form) => ({ ...form, randomDelay }))} />
            <View style={styles.modalActions}>
              <PrimaryButton label="Cancel" variant="ghost" onPress={() => setStepModalVisible(false)} />
              <PrimaryButton label="Add" onPress={addStep} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.muted,
  },
  menu: {
    gap: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.text,
    padding: spacing.md,
  },
  menuCollapsed: {
    alignSelf: "flex-start",
    minWidth: 140,
  },
  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  menuTitle: {
    ...typography.sectionTitle,
    color: colors.onPrimary,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  iconText: {
    ...typography.button,
    color: colors.onPrimary,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  stepsSection: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  emptyText: {
    ...typography.body,
    color: colors.muted,
  },
  stepCard: {
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  stepTitle: {
    ...typography.button,
    color: colors.text,
  },
  stepMeta: {
    ...typography.caption,
    color: colors.muted,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  modalCard: {
    gap: spacing.md,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  modalTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  rowInputs: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
  },
});
