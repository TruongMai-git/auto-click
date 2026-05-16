import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { PrimaryButton } from "../../components/common/PrimaryButton";
import { TextField } from "../../components/common/TextField";
import { scriptStorage } from "../../services/storage/scriptStorage";
import { colors, radius, spacing, typography } from "../../theme";
import { AutoClickScript } from "../../types/autoclicker";
import { RootStackParamList } from "../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const [scripts, setScripts] = useState<AutoClickScript[]>([]);
  const [selectedScript, setSelectedScript] = useState<AutoClickScript | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameVisible, setRenameVisible] = useState(false);

  const loadScripts = useCallback(async () => {
    setScripts(await scriptStorage.getAll());
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadScripts();
    }, [loadScripts]),
  );

  const openScript = (script: AutoClickScript) => {
    navigation.navigate("FloatingMenu", { scriptId: script.script_id });
  };

  const openRename = (script: AutoClickScript) => {
    setSelectedScript(script);
    setRenameValue(script.name);
    setRenameVisible(true);
  };

  const confirmDelete = (script: AutoClickScript) => {
    Alert.alert("Delete script", `Delete \"${script.name}\" from this device?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await scriptStorage.remove(script.script_id);
          await loadScripts();
        },
      },
    ]);
  };

  const showContextMenu = (script: AutoClickScript) => {
    Alert.alert(script.name, "Choose an action", [
      { text: "Rename", onPress: () => openRename(script) },
      { text: "Delete", style: "destructive", onPress: () => confirmDelete(script) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const saveRename = async () => {
    if (!selectedScript || !renameValue.trim()) {
      return;
    }

    await scriptStorage.rename(selectedScript.script_id, renameValue);
    setRenameVisible(false);
    setSelectedScript(null);
    await loadScripts();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>AutoClicker</Text>
        <Text style={styles.subtitle}>Local scripts for click and swipe automation.</Text>
      </View>

      <FlatList
        data={scripts}
        keyExtractor={(item) => item.script_id}
        contentContainerStyle={scripts.length === 0 ? styles.emptyList : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No scripts yet</Text>
            <Text style={styles.emptyText}>Tap Add Script to create an empty floating menu session.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openScript(item)}
            onLongPress={() => showContextMenu(item)}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          >
            <View>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardMeta}>{item.steps.length} steps</Text>
            </View>
            <Text style={styles.cardAction}>Open</Text>
          </Pressable>
        )}
      />

      <View style={styles.footer}>
        <PrimaryButton label="Add Script" onPress={() => navigation.navigate("FloatingMenu", {})} />
      </View>

      <Modal transparent visible={renameVisible} animationType="fade" onRequestClose={() => setRenameVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Rename script</Text>
            <TextField label="Script name" value={renameValue} onChangeText={setRenameValue} />
            <View style={styles.modalActions}>
              <PrimaryButton label="Cancel" variant="ghost" onPress={() => setRenameVisible(false)} />
              <PrimaryButton label="Save" onPress={saveRename} disabled={!renameValue.trim()} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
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
  list: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  emptyCard: {
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  emptyTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  emptyText: {
    ...typography.body,
    color: colors.muted,
    textAlign: "center",
  },
  card: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  cardMeta: {
    ...typography.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  cardAction: {
    ...typography.button,
    color: colors.primary,
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalCard: {
    gap: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  modalTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
  },
});
