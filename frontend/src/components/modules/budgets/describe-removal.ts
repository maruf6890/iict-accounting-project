interface LineItemLike {
  name: string;
  periods: Record<string, object>;
}

/** True when nothing has been typed into the row. The pre-filled university % doesn't count. */
export function isBlankLineItem(item: LineItemLike) {
  return (
    !item.name.trim() &&
    Object.values(item.periods).every((cell) =>
      Object.entries(cell).every(([key, value]) => key === "universityPayablePercent" || !value)
    )
  );
}

interface CategoryLike {
  code: string;
  name: string;
  lineItems: LineItemLike[];
}

export function isBlankCategory(category: CategoryLike) {
  return !category.code.trim() && !category.name.trim() && category.lineItems.every(isBlankLineItem);
}

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
