export function levelFromXp(xp: number) {
  if (xp < 100) return 1;
  if (xp < 240) return 2;
  if (xp < 420) return 3;
  if (xp < 660) return 4;
  if (xp < 960) return 5;
  return Math.floor((xp - 960) / 360) + 6;
}

export function nextLevelXp(level: number) {
  const thresholds = [0, 100, 240, 420, 660, 960];
  if (level < thresholds.length) return thresholds[level];
  return 960 + (level - 5) * 360;
}
