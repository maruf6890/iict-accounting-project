import { GLIndexDocument, GLIndexItem } from "@/types/accounts";

export type BudgetHead = GLIndexItem;

export async function get_budget_heads(
  type: "income" | "expense"
): Promise<BudgetHead[] | null> {
  try {
    const { default: data } = (await import(
      "@/lib/data/income_expenditure_heads.json"
    )) as { default: GLIndexDocument };
 
    return type === "income" ? data.sections.income : data.sections.expenditure;
  } catch (error) {
    console.error("Failed to load budget heads:", error);
    return null;
  }
}
 