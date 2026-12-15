"use client";

import type { StockSummary } from "@/lib/stock/availability";
import { StockBadge } from "@/components/admin/stock-badge";

export function ProductStockButton({
  productName,
  sizeCount,
  summary,
  onAdjust,
}: {
  productName: string;
  sizeCount: number;
  summary: StockSummary;
  onAdjust: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onAdjust}
      aria-label={`Ajustar stock de ${productName}`}
      className="inline-flex flex-col items-start gap-0.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <StockBadge summary={summary} className="cursor-pointer hover:bg-accent" />
      {summary.managedBySize && (
        <span className="text-xs text-muted-foreground">
          {sizeCount} {sizeCount === 1 ? "talle" : "talles"}
        </span>
      )}
    </button>
  );
}
