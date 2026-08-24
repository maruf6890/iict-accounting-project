"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeadSubheadSelector } from "./components/head-subhead-selector";
import { DetailsTable } from "./components/details-table";
import { SummaryTable } from "./components/summary-table";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import type { BudgetDocument, DetailRow, HeadConfig } from "@/lib/types/budget";

interface BudgetWorkspaceViewProps {
  heads: HeadConfig[];
  initialDocument: BudgetDocument;
  defaultTab?: "summary" | "details";
}

interface ActiveSelection {
  id: string;
  headCode: string;
  subheadCode: string;
}

export function BudgetWorkspaceView({
  heads,
  initialDocument,
  defaultTab = "details",
}: BudgetWorkspaceViewProps) {
  const [document, setDocument] = useState<BudgetDocument>(initialDocument);
  const [activeSelections, setActiveSelections] = useState<ActiveSelection[]>([
    {
      id: crypto.randomUUID(),
      headCode: heads[0]?.code ?? "",
      subheadCode: heads[0]?.subheads[0]?.code ?? "",
    },
  ]);

  function handleSelectionChange(
    id: string,
    field: "head" | "subhead",
    value: string
  ) {
    setActiveSelections((prev) =>
      prev.map((sel) => {
        if (sel.id !== id) return sel;
        if (field === "head") {
          const head = heads.find((h) => h.code === value);
          return {
            ...sel,
            headCode: value,
            subheadCode: head?.subheads[0]?.code ?? "",
          };
        } else {
          return {
            ...sel,
            subheadCode: value,
          };
        }
      })
    );
  }

  function handleAddSelection() {
    const selectedHeadCodes = activeSelections.map((s) => s.headCode);
    const nextHead = heads.find((h) => !selectedHeadCodes.includes(h.code)) || heads[0];

    setActiveSelections((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        headCode: nextHead?.code ?? "",
        subheadCode: nextHead?.subheads[0]?.code ?? "",
      },
    ]);
  }

  function handleRemoveSelection(id: string) {
    if (activeSelections.length <= 1) return;
    setActiveSelections((prev) => prev.filter((sel) => sel.id !== id));
  }

  function handleDetailsChange(subheadCode: string, rows: DetailRow[]) {
    setDocument((prev) => ({
      ...prev,
      details: { ...prev.details, [subheadCode]: rows },
      updatedAt: new Date().toISOString(),
    }));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-medium">{document.title}</h1>
          <p className="text-sm text-muted-foreground">
            Financial year {document.financialYear}
          </p>
        </div>
        <Badge variant={document.status === "finalized" ? "default" : "outline"}>
          {document.status === "finalized" ? "Finalized" : "Draft"}
        </Badge>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="pt-4">
          <SummaryTable
            heads={heads}
            detailsBySubhead={document.details}
            financialYear={document.financialYear}
          />
        </TabsContent>

        <TabsContent value="details" className="flex flex-col gap-6 pt-4">
          {activeSelections.map((selection, index) => {
            const currentHead = heads.find((h) => h.code === selection.headCode);
            const currentSubhead = currentHead?.subheads.find((s) => s.code === selection.subheadCode) ?? null;

            return (
              <div key={selection.id} className="relative rounded-lg border p-6 space-y-6 bg-card">
                {activeSelections.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-4 right-4 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleRemoveSelection(selection.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}

                <div className="pr-12">
                  <HeadSubheadSelector
                    heads={heads}
                    selectedHeadCode={selection.headCode}
                    selectedSubheadCode={selection.subheadCode}
                    onHeadChange={(headCode) => handleSelectionChange(selection.id, "head", headCode)}
                    onSubheadChange={(subheadCode) => handleSelectionChange(selection.id, "subhead", subheadCode)}
                  />
                </div>

                {currentSubhead ? (
                  <DetailsTable
                    key={`${selection.id}-${currentSubhead.code}`}
                    subhead={currentSubhead}
                    rows={document.details[currentSubhead.code] ?? []}
                    onChange={(rows) => handleDetailsChange(currentSubhead.code, rows)}
                    financialYear={document.financialYear}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Select a head and sub-head to enter details.
                  </p>
                )}
              </div>
            );
          })}

          <div className="flex justify-start">
            <Button
              variant="outline"
              onClick={handleAddSelection}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add another head
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
