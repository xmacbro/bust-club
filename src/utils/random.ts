export function randomFloat(): number {
  return Math.random();
}

export function randomBoolean(probabilityTrue = 0.5): boolean {
  return randomFloat() < probabilityTrue;
}