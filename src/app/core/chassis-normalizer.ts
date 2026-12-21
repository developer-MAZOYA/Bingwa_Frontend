export function normalizeChassis(input: string): string {

  const value = input
    .trim()
    .toUpperCase()
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, '')
    .replace(/-+/g, '-');

  // International VIN.
  if (/^[A-HJ-NPR-Z0-9]{17}$/.test(value)) {
    return value;
  }

  // Already formatted Japanese chassis.
  if (/^[A-Z0-9]+-[0-9]+$/.test(value)) {
    return value;
  }

  // Common seven-digit Japanese serial format.
  const match = value.match(
    /^([A-Z0-9]*[A-Z][0-9]{1,3})([0-9]{7})$/
  );

  if (match) {
    return `${match[1]}-${match[2]}`;
  }

  return value;
}
