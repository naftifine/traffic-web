const LEVEL_COLORS = {
  smooth: '#2d7a44',
  slow: '#f2a93b',
  heavy: '#de4b39',
};

export function classifyCongestion(score) {
  if (score < 0.45) {
    return 'smooth';
  }

  if (score < 0.7) {
    return 'slow';
  }

  return 'heavy';
}

export function computeCongestionScore({
  congestionIndex,
  jamFactor,
  speedLimitRatio,
  relativeCongestionIndex,
}) {
  const cIndex = Number(congestionIndex) || 0;
  const jam = Number(jamFactor) || 0;
  const speedRatio = Number(speedLimitRatio) || 0;
  const relative = Number(relativeCongestionIndex) || 0;

  const normalizedJam = Math.max(0, Math.min(jam / 10, 1));
  const normalizedSpeedPenalty = 1 - Math.max(0, Math.min(speedRatio, 1));

  const score = (cIndex * 0.45) + (normalizedJam * 0.2) + (normalizedSpeedPenalty * 0.2) + (relative * 0.15);
  return Math.max(0, Math.min(score, 1));
}

export function getLevelColor(level) {
  return LEVEL_COLORS[level] || '#2d7a44';
}

export const levelLabels = {
  smooth: 'Thông thoáng',
  slow: 'Di chuyển chậm',
  heavy: 'Kẹt xe cao',
};
