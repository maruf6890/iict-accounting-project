let counter = 10;

export function nextId(prefix = "id"): string {
  counter += 1;
  return `${prefix}_${counter}`;
}
