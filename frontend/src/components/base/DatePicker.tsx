"use client"
import * as React from "react"
import { format } from "date-fns"
import { ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export function DatePicker({
  date,
  setDate,
  label,
  required = false,
  id,
  className,
}: {
  date?: Date
  setDate: (date: Date | undefined) => void
  label?: string
  required?: boolean
  id?: string
  className?: string
}) {
  const generatedId = React.useId()
  const inputId = id ?? generatedId
  const [open, setOpen] = React.useState(false)
  const thisYear = new Date().getFullYear()

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium">
          {label}
          {required && <span className="text-destructive"> *</span>}
        </label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={inputId}
            variant="outline"
            data-empty={!date}
            className="w-[212px] justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
          >
            {date ? format(date, "PPP") : <span>Pick a date</span>}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(next) => {
              setDate(next)
              setOpen(false)
            }}
            defaultMonth={date}
            captionLayout="dropdown"
            startMonth={new Date(2000, 0)}
            endMonth={new Date(thisYear + 10, 11)}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}