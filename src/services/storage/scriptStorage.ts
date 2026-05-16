import { AutoClickScript } from "../../types/autoclicker";
import { deviceStorage } from "./deviceStorage";

const STORAGE_KEY = "AUTO_CLICKER_SCRIPTS_V1";

async function readScripts(): Promise<AutoClickScript[]> {
  const raw = await deviceStorage.getString(STORAGE_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as AutoClickScript[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeScripts(scripts: AutoClickScript[]) {
  await deviceStorage.setString(STORAGE_KEY, JSON.stringify(scripts));
}

export const scriptStorage = {
  async getAll() {
    const scripts = await readScripts();
    return scripts.sort((a, b) => b.updated_at - a.updated_at);
  },

  async getById(scriptId: string) {
    const scripts = await readScripts();
    return scripts.find((script) => script.script_id === scriptId) ?? null;
  },

  async save(script: AutoClickScript) {
    const scripts = await readScripts();
    const existingIndex = scripts.findIndex((item) => item.script_id === script.script_id);

    if (existingIndex >= 0) {
      scripts[existingIndex] = script;
    } else {
      scripts.push(script);
    }

    await writeScripts(scripts);
    return script;
  },

  async rename(scriptId: string, name: string) {
    const scripts = await readScripts();
    const nextScripts = scripts.map((script) =>
      script.script_id === scriptId
        ? { ...script, name: name.trim(), updated_at: Date.now() }
        : script,
    );
    await writeScripts(nextScripts);
  },

  async remove(scriptId: string) {
    const scripts = await readScripts();
    await writeScripts(scripts.filter((script) => script.script_id !== scriptId));
  },

  async clearAll() {
    await deviceStorage.remove(STORAGE_KEY);
  },
};