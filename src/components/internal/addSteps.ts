/** Decimal places of `value`, not counting the noise in the last digits of a float. */
function decimals(value: number) {
  if (!Number.isFinite(value) || value === 0) {
    return 0;
  }

  const [digits = '', exponent = '0'] = String(value).split('e');
  const written = (digits.split('.')[1]?.length ?? 0) - Number(exponent);
  const exact = 12 - Math.floor(Math.log10(Math.abs(value)));

  // 100 is the most `toFixed` takes.
  return Math.min(Math.max(Math.min(written, exact), 0), 100);
}

/** `from + count * step`, where 0.1 + 0.2 is 0.3. */
export function addSteps(from: number, count: number, step: number) {
  return Number(
    (from + count * step).toFixed(Math.max(decimals(from), decimals(step)))
  );
}
