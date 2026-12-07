import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { getBudgetReportData } from "./report.service";
import { renderBudgetReportHtml } from "./pdf-template";
import { renderHtmlToPdf } from "./pdf-renderer";

export const getBudgetPdfHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await getBudgetReportData(req.params.id, { id: req.user!.sub, role: req.user!.role });
  const html = renderBudgetReportHtml(data);
  const pdfBuffer = await renderHtmlToPdf(html);

  const rawTitle = data.budget.titleBn ?? data.budget.title;

  // HTTP header values must be ASCII/Latin-1 — Bengali characters would
  // throw ERR_INVALID_CHAR if used directly in Content-Disposition. Strip
  // to an ASCII-safe fallback name, and separately provide the full
  // Bengali name via the RFC 5987 filename* parameter for clients that
  // support it (all modern browsers do).
  const asciiFallback =
    rawTitle
      .replace(/[^\x20-\x7E]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) || data.budget.id;
  const utf8Filename = `${rawTitle.trim().replace(/\s+/g, "-").slice(0, 80) || data.budget.id}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="budget-${asciiFallback}.pdf"; filename*=UTF-8''${encodeURIComponent(
      `budget-${utf8Filename}`,
    )}`,
  );
  res.status(200).send(pdfBuffer);
});
