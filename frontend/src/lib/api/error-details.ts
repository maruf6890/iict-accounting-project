export interface ErrorDetail {
  field?: string;
  message: string;
}

const LIST_NAMES: Record<string, string> = {
  groups: "Group",
  categories: "Category",
  lineItems: "Line item",
};

/** "groups.0.categories.1.code" → "Group 1 › Category 2 › Code" */
function fieldLabel(path: string): string {
  const parts = path.split(".");
  const labels: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (LIST_NAMES[part] && /^\d+$/.test(parts[i + 1] ?? "")) {
      labels.push(`${LIST_NAMES[part]} ${Number(parts[++i]) + 1}`);
    } else if (part !== "periods" && part !== "body") {
      const words = part.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
      labels.push(words.charAt(0).toUpperCase() + words.slice(1));
    }
  }
  return labels.join(" › ");
}

const PLAIN_MESSAGES: [RegExp, string][] = [
  [/^String must contain at most (\d+) character\(s\)$/, "must be $1 characters or fewer"],
  [/^String must contain at least 1 character\(s\)$/, "is required"],
  [/^String must contain at least (\d+) character\(s\)$/, "must be at least $1 characters"],
  [/^Number must be greater than or equal to (.+)$/, "must be $1 or more"],
  [/^Number must be less than or equal to (.+)$/, "must be $1 or less"],
  [/^Required$/, "is required"],
];

/** A validation message that says which field it's about. */
export function describeValidationError({ field, message }: ErrorDetail): string {
  const label = field ? fieldLabel(field) : "";
  const match = PLAIN_MESSAGES.find(([pattern]) => pattern.test(message));
  if (match) {
    const plain = message.replace(match[0], match[1]);
    return label ? `${label} ${plain}` : `This value ${plain}`;
  }
  return label ? `${label}: ${message}` : message;
}
