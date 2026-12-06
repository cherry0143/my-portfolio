export function clamp(value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

export function lerp(start: number, end: number, amount: number) {
  return start + (end - start) * amount;
}

export function smoothstep(value: number) {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
}

export function damp(current: number, target: number, lambda: number, delta: number) {
  return lerp(current, target, 1 - Math.exp(-lambda * delta));
}

export function dampVector(
  current: [number, number, number],
  target: [number, number, number],
  lambda: number,
  delta: number,
) {
  return [
    damp(current[0], target[0], lambda, delta),
    damp(current[1], target[1], lambda, delta),
    damp(current[2], target[2], lambda, delta),
  ] as [number, number, number];
}

export function formatIndex(value: number) {
  return String(value).padStart(2, "0");
}

export function seededRandom(seed: number) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
