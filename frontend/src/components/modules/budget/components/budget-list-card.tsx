"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatDate } from "@/lib/budget/format";
import type { BudgetListItem } from "@/lib/types/budget";

interface BudgetListCardProps {
  item: BudgetListItem;
  onDownload: (item: BudgetListItem) => void;
}

export function BudgetListCard({ item, onDownload }: BudgetListCardProps) {
  const workspaceHref = `/admin/budget/${item.module}/${item.id}`;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <p className="font-medium">{item.title}</p>
          <p className="text-sm text-muted-foreground">
            Financial year {item.financialYear}
          </p>
        </div>
        <Badge variant={item.status === "finalized" ? "default" : "outline"}>
          {item.status === "finalized" ? "Finalized" : "Draft"}
        </Badge>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Updated {formatDate(item.updatedAt)}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => onDownload(item)}>
            Download
          </Button>
          <Button variant="secondary" size="sm" asChild>
            <Link href={workspaceHref}>View</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={workspaceHref}>Edit</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
