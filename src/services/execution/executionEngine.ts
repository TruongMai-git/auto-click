import { AutoClickScript, AutoClickStep } from "../../types/autoclicker";
import { getActualDelay, sleep } from "../../utils/delay";
import { overlayController } from "../overlay/overlayController";

export type StopReason = "user" | "count" | "duration" | "complete" | "error";

export type ExecutionEvent =
  | { type: "loop_start"; loopIndex: number }
  | { type: "step_start"; loopIndex: number; stepIndex: number; step: AutoClickStep }
  | { type: "step_complete"; loopIndex: number; stepIndex: number; step: AutoClickStep }
  | { type: "stopped"; reason: StopReason };

export type ExecutionController = {
  stop: () => void;
  isRunning: () => boolean;
};

type RunOptions = {
  onEvent?: (event: ExecutionEvent) => void;
};

export function runScript(script: AutoClickScript, options: RunOptions = {}): ExecutionController {
  let running = true;
  const startedAt = Date.now();

  const stopWith = (reason: StopReason) => {
    if (running) {
      running = false;
      options.onEvent?.({ type: "stopped", reason });
    }
  };

  const shouldContinue = (completedLoops: number) => {
    if (!running) {
      return false;
    }

    if (script.loop_config.type === "count") {
      return completedLoops < script.loop_config.value;
    }

    const durationMs = script.loop_config.value * 60 * 1000;
    return Date.now() - startedAt < durationMs;
  };

  void (async () => {
    let loopIndex = 0;

    while (shouldContinue(loopIndex)) {
      options.onEvent?.({ type: "loop_start", loopIndex });

      for (let stepIndex = 0; stepIndex < script.steps.length; stepIndex += 1) {
        if (!running) {
          return;
        }

        const step = script.steps[stepIndex];
        const delay = getActualDelay(step.delay_ms, step.is_delay_random);
        await sleep(delay);

        if (!running) {
          return;
        }

        options.onEvent?.({ type: "step_start", loopIndex, stepIndex, step });

        if (step.step_type === "click") {
          await overlayController.performClick(step.coordinates.x, step.coordinates.y);
        } else {
          await overlayController.performSwipe(
            step.coordinates.x,
            step.coordinates.y,
            step.coordinates.end_x ?? step.coordinates.x,
            step.coordinates.end_y ?? step.coordinates.y,
          );
        }

        options.onEvent?.({ type: "step_complete", loopIndex, stepIndex, step });
      }

      loopIndex += 1;

      if (!shouldContinue(loopIndex)) {
        break;
      }

      const interval = getActualDelay(script.loop_config.interval_ms, script.loop_config.is_interval_random);
      await sleep(interval);
    }

    stopWith(script.loop_config.type === "count" ? "count" : "duration");
  })().catch(() => stopWith("error"));

  return {
    stop: () => stopWith("user"),
    isRunning: () => running,
  };
}
