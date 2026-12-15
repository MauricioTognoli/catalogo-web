import type { SupabaseClient } from "@supabase/supabase-js";
import { summarizeStock, type StockState } from "@/lib/stock/availability";
import type { FilterableProduct } from "./product-filters";

export const PRODUCTS_PAGE_SIZE = 50;

const FACTS_BATCH_SIZE = 1000;

export type ProductFacts = FilterableProduct & {
  id: string;
};

type ProductFactsRow = {
  id: string;
  name: string;
  material: string | null;
  available: boolean;
  stock: number | null;
  category_id: string | null;
  category: { name: string } | null;
  product_image: { id: string }[];
  product_size: { stock: number | null; available: boolean }[];
};

export function toProductFacts(row: ProductFactsRow): ProductFacts {
  const stockState: StockState = summarizeStock({
    stock: row.stock,
    sizes: row.product_size,
  }).state;

  return {
    id: row.id,
    name: row.name,
    material: row.material,
    available: row.available,
    categoryId: row.category_id,
    categoryName: row.category?.name ?? null,
    imageCount: row.product_image.length,
    stockState,
  };
}

export async function loadProductFacts(
  supabase: SupabaseClient,
  businessId: string,
): Promise<ProductFacts[]> {
  const facts: ProductFacts[] = [];

  for (let from = 0; ; from += FACTS_BATCH_SIZE) {
    const { data, error } = await supabase
      .from("product")
      .select(
        "id, name, material, available, stock, category_id, category:category_id(name), product_image(id), product_size(stock, available)",
      )
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + FACTS_BATCH_SIZE - 1)
      .returns<ProductFactsRow[]>();

    if (error) throw error;

    facts.push(...data.map(toProductFacts));
    if (data.length < FACTS_BATCH_SIZE) return facts;
  }
}

export type Page<T> = {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
};

export function paginate<T>(
  items: T[],
  requestedPage: number,
  pageSize: number = PRODUCTS_PAGE_SIZE,
): Page<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const requested = Number.isFinite(requestedPage)
    ? Math.trunc(requestedPage)
    : 1;
  const page = Math.min(Math.max(requested, 1), pageCount);
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page,
    pageCount,
    total,
  };
}

export function parsePageParam(value: string | null | undefined): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}
