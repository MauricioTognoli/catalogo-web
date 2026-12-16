"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { ArrowDownUp, Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import {
  hasActiveFilters,
  listingHref,
  SORT_OPTIONS,
  type ListingParams,
} from "@/lib/catalog/product-listing";
import { cn } from "@/lib/utils/cn";

const PILL_CLASS =
  "flex min-h-11 w-full items-center justify-between gap-3 rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium text-brand transition-colors hover:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand data-[state=open]:border-brand";

const PANEL_CLASS =
  "z-30 w-(--radix-popover-trigger-width) min-w-64 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg";

function Pill({
  icon,
  label,
  badge,
  children,
  open,
  onOpenChange,
}: {
  icon: ReactNode;
  label: string;
  badge?: number;
  children: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger className={PILL_CLASS}>
        <span className="flex items-center gap-2.5">
          {icon}
          {label}
          {badge ? (
            <span className="flex size-5 items-center justify-center rounded-full bg-brand text-xs text-brand-foreground">
              {badge}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={8} className={PANEL_CLASS}>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm text-zinc-800 hover:bg-cream">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-brand"
      />
      {children}
    </label>
  );
}

export function ListingToolbar({
  params,
  materials,
}: {
  params: ListingParams;
  materials: string[];
}) {
  const router = useRouter();
  const [sortOpen, setSortOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState(params);

  const activeCount =
    Number(params.enStock) + Number(params.enOferta) + Number(params.material !== null);

  function selectSort(orden: ListingParams["orden"]) {
    setSortOpen(false);
    router.push(listingHref({ ...params, orden }));
  }

  function handleFiltersOpenChange(next: boolean) {
    if (next) setDraft(params);
    setFiltersOpen(next);
  }

  function applyFilters(next: ListingParams) {
    setFiltersOpen(false);
    router.push(listingHref(next));
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <Pill
        icon={<ArrowDownUp className="size-5" aria-hidden="true" />}
        label="Ordenar por"
        open={sortOpen}
        onOpenChange={setSortOpen}
      >
        <ul role="listbox" aria-label="Ordenar por">
          {SORT_OPTIONS.map((option) => (
            <li key={option.value} role="option" aria-selected={params.orden === option.value}>
              <button
                type="button"
                onClick={() => selectSort(option.value)}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand",
                  params.orden === option.value ? "font-medium text-brand" : "text-zinc-800",
                )}
              >
                {option.label}
                {params.orden === option.value && (
                  <Check className="size-4" aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </Pill>

      <Pill
        icon={<SlidersHorizontal className="size-5" aria-hidden="true" />}
        label="Filtros"
        badge={activeCount}
        open={filtersOpen}
        onOpenChange={handleFiltersOpenChange}
      >
        <div className="space-y-1">
          <CheckRow
            checked={draft.enStock}
            onChange={(enStock) => setDraft({ ...draft, enStock })}
          >
            Solo con stock
          </CheckRow>
          <CheckRow
            checked={draft.enOferta}
            onChange={(enOferta) => setDraft({ ...draft, enOferta })}
          >
            Solo en oferta
          </CheckRow>

          {materials.length > 0 && (
            <fieldset className="border-t border-zinc-100 pt-2">
              <legend className="px-3 pt-1 pb-1 text-xs font-semibold tracking-[0.15em] text-zinc-500 uppercase">
                Material
              </legend>
              {materials.map((material) => (
                <CheckRow
                  key={material}
                  checked={draft.material === material}
                  onChange={(checked) =>
                    setDraft({ ...draft, material: checked ? material : null })
                  }
                >
                  {material}
                </CheckRow>
              ))}
            </fieldset>
          )}

          <div className="flex gap-2 border-t border-zinc-100 pt-3">
            <button
              type="button"
              disabled={!hasActiveFilters(draft)}
              onClick={() =>
                applyFilters({ ...draft, enStock: false, enOferta: false, material: null })
              }
              className="min-h-11 flex-1 rounded-full border border-zinc-300 text-sm font-medium text-zinc-700 transition-colors hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50"
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={() => applyFilters(draft)}
              className="min-h-11 flex-1 rounded-full bg-brand text-sm font-medium text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Aplicar
            </button>
          </div>
        </div>
      </Pill>
    </div>
  );
}
