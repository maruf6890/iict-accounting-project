import { type ReactNode } from "react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  /** Main heading text */
  title: ReactNode
  /** Optional supporting text shown under the title */
  description?: ReactNode
  /** Actions rendered on the right (buttons, modals, filters, etc.) */
  actions?: ReactNode
  className?: string
}

/**
 * PageHeader
 *
 * Standard header for top-level pages: title on the left,
 * actions (buttons, modals, dropdowns) on the right.
 *
 * Usage:
 *   <PageHeader
 *     title={`${module === "income" ? "IICT Income" : "Expense"} budgets`}
 *     description="Manage budget line items for this fiscal year."
 *     actions={<AddBudgetModal module={module} onCreate={handleCreate} />}
 *   />
 */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="">
        <h1 className="text-lg font-medium tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  )
}

export default PageHeader