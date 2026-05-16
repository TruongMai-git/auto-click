export function getActualDelay(baseMs: number, randomEnabled: boolean) {
  const safeBase = Math.max(0, Math.floor(baseMs));

  if (!randomEnabled || safeBase === 0) {
    return safeBase;
  }

  return safeBase + Math.floor(Math.random() * safeBase * 0.05);
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
