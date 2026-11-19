export function createConfetti(random = Math.random) {
  return Array.from({ length: 24 }, () => ({
    x: random() * 360 - 180,
    rise: 70 + random() * 120,
    fall: 100 + random() * 160,
    rotate: random() * 720 - 360,
    duration: 1.2 + random() * 0.6,
    color: Math.floor(random() * 4)
  }));
}
