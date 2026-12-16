import type { PublicProductCard } from "./products";

export const SORT_OPTIONS = [
  { value: "novedades", label: "Más nuevos" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
  { value: "nombre", label: "Nombre: A a Z" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export type ListingParams = {
  categoria: string | null;
  orden: SortKey;
  enStock: boolean;
  enOferta: boolean;
  material: string | null;
};

export const DEFAULT_LISTING: ListingParams = {
  categoria: null,
  orden: "novedades",
  enStock: false,
  enOferta: false,
  material: null,
};

type RawParams = Record<string, string | string[] | undefined>;

function single(value: string | string[] | undefined): string | null {
  const first = Array.isArray(value) ? value[0] : value;
  const trimmed = first?.trim();
  return trimmed ? trimmed : null;
}

export function parseListingParams(raw: RawParams): ListingParams {
  const orden = single(raw.orden);

  return {
    categoria: single(raw.categoria),
    orden: SORT_OPTIONS.some((option) => option.value === orden)
      ? (orden as SortKey)
      : DEFAULT_LISTING.orden,
    enStock: single(raw.stock) === "1",
    enOferta: single(raw.ofertas) === "1",
    material: single(raw.material),
  };
}

export function listingHref(params: Partial<ListingParams>): string {
  const merged = { ...DEFAULT_LISTING, ...params };
  const query = new URLSearchParams();

  if (merged.categoria) query.set("categoria", merged.categoria);
  if (merged.orden !== DEFAULT_LISTING.orden) query.set("orden", merged.orden);
  if (merged.enStock) query.set("stock", "1");
  if (merged.enOferta) query.set("ofertas", "1");
  if (merged.material) query.set("material", merged.material);

  const search = query.toString();
  return search ? `/productos?${search}` : "/productos";
}

export function hasActiveFilters(params: ListingParams): boolean {
  return params.enStock || params.enOferta || params.material !== null;
}

export function listingMaterials(products: PublicProductCard[]): string[] {
  const materials = new Set<string>();
  for (const product of products) {
    const material = product.material?.trim();
    if (material) materials.add(material);
  }
  return [...materials].sort((a, b) => a.localeCompare(b, "es"));
}

export function applyListing(
  products: PublicProductCard[],
  params: ListingParams,
  categoryId: string | null,
): PublicProductCard[] {
  const filtered = products.filter(
    (product) =>
      (categoryId === null || product.categoryId === categoryId) &&
      (!params.enStock || product.inStock) &&
      (!params.enOferta || product.compareAtPrice !== null) &&
      (params.material === null || product.material?.trim() === params.material),
  );

  switch (params.orden) {
    case "precio-asc":
      return [...filtered].sort((a, b) => a.price - b.price);
    case "precio-desc":
      return [...filtered].sort((a, b) => b.price - a.price);
    case "nombre":
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name, "es"));
    default:
      return filtered;
  }
}
