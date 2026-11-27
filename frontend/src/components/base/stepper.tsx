import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  id: string;
  title: string;
  /** Short line under the title, shown on wider screens. */
  hint?: string;
}

interface StepperProps {
  steps: Step[];
  current: number;
  /** Which steps show a tick. */
  isDone: (index: number) => boolean;
  /** Steps that can't be jumped to yet are disabled. */
  canVisit: (index: number) => boolean;
  /** Steps with something to correct are marked red. */
  hasError?: (index: number) => boolean;
  onSelect: (index: number) => void;
}

export function Stepper({ steps, current, isDone, canVisit, hasError, onSelect }: StepperProps) {
  return (
    <nav aria-label="Progress">
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const active = index === current;
          const invalid = !!hasError?.(index);
          const done = !active && !invalid && isDone(index);
          return (
            <li key={step.id} className={cn("flex items-center", index > 0 && "flex-auto")}>
              {index > 0 && (
                // The line from the previous step to this one.
                <span
                  aria-hidden
                  className={cn(
                    "mx-2 h-0.5 min-w-2 flex-1 rounded-full transition-colors sm:mx-3",
                    isDone(index - 1) ? "bg-primary" : "bg-border"
                  )}
                />
              )}
              <button
                type="button"
                disabled={!canVisit(index)}
                onClick={() => onSelect(index)}
                aria-current={active ? "step" : undefined}
                aria-label={`Step ${index + 1} of ${steps.length}: ${step.title}${done ? " (completed)" : ""}${invalid ? " (needs attention)" : ""}`}
                className="group flex shrink-0 items-center gap-2 rounded-md text-left focus-visible:outline-none disabled:cursor-default"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2",
                    done && "border-primary bg-primary text-primary-foreground",
                    active && "border-primary bg-surface text-primary ring-4 ring-primary/15",
                    !done && !active && "border-base bg-surface text-muted-foreground",
                    invalid && "border-destructive text-destructive"
                  )}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                </span>
                {/* Phones only have room to name the current step. */}
                <span className={cn("flex-col", active ? "flex" : "hidden sm:flex")}>
                  <span
                    className={cn(
                      "text-sm leading-tight",
                      active ? "font-semibold text-color-base" : "font-medium text-muted-foreground",
                      invalid && "text-destructive"
                    )}
                  >
                    {step.title}
                  </span>
                  {step.hint && (
                    <span className="hidden whitespace-nowrap text-xs leading-tight text-muted-foreground sm:block">{step.hint}</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
