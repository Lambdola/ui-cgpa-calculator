export default function roundToTwo(value: number | string): number {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}
