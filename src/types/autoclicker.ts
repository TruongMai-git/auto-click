export type StepType = "click" | "swipe";

export type LoopType = "count" | "duration";

export type StepCoordinates = {
  x: number;
  y: number;
  end_x?: number;
  end_y?: number;
};

export type AutoClickStep = {
  id: string;
  step_type: StepType;
  coordinates: StepCoordinates;
  delay_ms: number;
  is_delay_random: boolean;
};

export type LoopConfig = {
  type: LoopType;
  value: number;
  interval_ms: number;
  is_interval_random: boolean;
};

export type AutoClickScript = {
  script_id: string;
  name: string;
  loop_config: LoopConfig;
  steps: AutoClickStep[];
  created_at: number;
  updated_at: number;
};

export type ScriptDraft = {
  script_id?: string;
  name: string;
  loop_config: LoopConfig;
  steps: AutoClickStep[];
};

export const defaultLoopConfig: LoopConfig = {
  type: "count",
  value: 1,
  interval_ms: 1000,
  is_interval_random: false,
};
