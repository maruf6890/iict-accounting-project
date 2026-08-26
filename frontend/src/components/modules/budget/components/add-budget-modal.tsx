"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  createBudgetSchema,
  type CreateBudgetInput,
} from "@/lib/schemas/budget";
import type { BudgetModule } from "@/lib/types/budget";
import { AppButton } from "@/components/base/AppButton";
import { Plus } from "lucide-react";

interface AddBudgetModalProps {
  module: BudgetModule;
  onCreate: (input: CreateBudgetInput) => void;
}

export function AddBudgetModal({ module, onCreate }: AddBudgetModalProps) {
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateBudgetInput>({
    resolver: zodResolver(createBudgetSchema),
    defaultValues: { module, title: "", financialYear: "" },
  });

  function onSubmit(values: CreateBudgetInput) {
    onCreate(values);
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <AppButton startIcon={<Plus className="size-4" />}>
          Add new {module === "income" ? "income" : "expense"} budget
        </AppButton>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Add new {module === "income" ? "income" : "expense"} budget
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Income budget 2026-2027"
              {...register("title")}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="financialYear">Financial year</Label>
            <Input
              id="financialYear"
              placeholder="2026-2027"
              {...register("financialYear")}
            />
            {errors.financialYear && (
              <p className="mt-1 text-xs text-destructive">
                {errors.financialYear.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              Create budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
