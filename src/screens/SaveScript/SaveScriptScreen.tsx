import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../components/common/PrimaryButton";
import { TextField } from "../../components/common/TextField";
import { ToggleRow } from "../../components/common/ToggleRow";
import { scriptStorage } from "../../services/storage/scriptStorage";
import { colors, radius, spacing, typography } from "../../theme";
import { AutoClickScript, LoopType } from "../../types/autoclicker";
import { RootStackParamList } from "../../types/navigation";
import { createId } from "../../utils/ids";

type Props = NativeStackScreenProps<RootStackParamList, "SaveScript">;

export function SaveScriptScreen({ navigation, route }: Props) {
  const [name, setName] = useState(route.params.name ?? "New AutoClick Script");
  const [loopType, setLoopType] = useState<LoopType>("count");
  const [loopValue, setLoopValue] = useState("1");
  const [intervalMs, setIntervalMs] = useState("1000");
  const [intervalRandom, setIntervalRandom] = useState(false);

  const saveScript = async () => {
    const parsedLoopValue = Number(loopValue);
    const parsedInterval = Number(intervalMs);

    if (!name.trim()) {
      Alert.alert("Missing name", "Script name is required.");
      return;
    }

    if (!Number.isInteger(parsedLoopValue) || parsedLoopValue <= 0) {
      Alert.alert("Invalid loop value", loopType === "count" ? "Enter a positive loop count." : "Enter duration in minutes.");
      return;
    }

    if (!Number.isInteger(parsedInterval) || parsedInterval < 0) {
      Alert.alert("Invalid interval", "Interval must be zero or a positive number of milliseconds.");
      return;
    }

    const now = Date.now();
    const script: AutoClickScript = {
      script_id: route.params.scriptId ?? createId("script"),
      name: name.trim(),
      loop_config: {
        type: loopType,
        value: parsedLoopValue,
        interval_ms: parsedInterval,
        is_interval_random: intervalRandom,
      },
      steps: route.params.steps,
      created_at: now,
      updated_at: now,
    };

    await scriptStorage.save(script);
    navigation.navigate("Home");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <Text style={styles.title}>Loop & Save</Text>
        <Text style={styles.subtitle}>{route.params.steps.length} steps will be stored locally on this device.</Text>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>General</Text>
        <TextField label="Script name" value={name} onChangeText={setName} />
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Loop Settings</Text>
        <View style={styles.segmented}>
          <Pressable
            onPress={() => setLoopType("count")}
            style={[styles.segment, loopType === "count" && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, loopType === "count" && styles.segmentTextActive]}>By count</Text>
          </Pressable>
          <Pressable
            onPress={() => setLoopType("duration")}
            style={[styles.segment, loopType === "duration" && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, loopType === "duration" && styles.segmentTextActive]}>By time</Text>
          </Pressable>
        </View>
        <TextField
          label={loopType === "count" ? "Loop count N" : "Duration in minutes"}
          value={loopValue}
          keyboardType="numeric"
          onChangeText={setLoopValue}
        />
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Interval Between Loops</Text>
        <TextField label="Interval (ms)" value={intervalMs} keyboardType="numeric" onChangeText={setIntervalMs} />
        <ToggleRow label="Random Interval +5%" value={intervalRandom} onValueChange={setIntervalRandom} />
      </View>

      <PrimaryButton label="Save Script" onPress={saveScript} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  section: {
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.muted,
  },
  sectionCard: {
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  segmented: {
    flexDirection: "row",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    ...typography.button,
    color: colors.text,
  },
  segmentTextActive: {
    color: colors.onPrimary,
  },
});
