let counter = 1;

export function nextId(prefix = "acct"): string {
  counter += 1;
  return `${prefix}_${counter}`;
}
