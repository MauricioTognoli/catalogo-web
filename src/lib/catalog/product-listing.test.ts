import { describe, expect, it } from "vitest";
import {
  applyListing,
  DEFAULT_LISTING,
  hasActiveFilters,
  listingHref,
  listingMaterials,
  parseListingParams,
} from "./product-listing";
import type { PublicProductCard } from "./products";

function product(overrides: Partial<PublicProductCard>): PublicProductCard {
  return {
    id: "p",
    categoryId: "c1",
    name: "Anillo",
    slug: "anillo",
    price: 100,
    compareAtPrice: null,
    offerEndsAt: null,
    material: null,
    mainImageUrl: null,
    hasAvailableSizes: false,
    inStock: true,
    ...overrides,
  };
}

const items = [
  product({ id: "a", name: "Cinto", price: 300, material: "Cuero" }),
  product({ id: "b", name: "Aro", price: 100, categoryId: "c2", inStock: false }),
  product({ id: "c", name: "Bolso", price: 200, compareAtPrice: 250, material: "Cuero" }),
];

describe("parseListingParams", () => {
  it("usa los valores por defecto sin parámetros", () => {
    expect(parseListingParams({})).toEqual(DEFAULT_LISTING);
  });

  it("ignora un orden desconocido y toma el primer valor de un arreglo", () => {
    expect(parseListingParams({ orden: "xx", categoria: ["carteras", "otra"] })).toEqual({
      ...DEFAULT_LISTING,
      categoria: "carteras",
    });
  });

  it("lee los filtros", () => {
    expect(
      parseListingParams({ stock: "1", ofertas: "1", material: "Cuero", orden: "nombre" }),
    ).toEqual({
      categoria: null,
      orden: "nombre",
      enStock: true,
      enOferta: true,
      material: "Cuero",
    });
  });
});

describe("listingHref", () => {
  it("omite los valores por defecto", () => {
    expect(listingHref({})).toBe("/productos");
  });

  it("serializa categoría, orden y filtros", () => {
    expect(listingHref({ categoria: "cintos", orden: "precio-asc", enStock: true })).toBe(
      "/productos?categoria=cintos&orden=precio-asc&stock=1",
    );
  });
});

describe("applyListing", () => {
  it("filtra por categoría", () => {
    expect(applyListing(items, DEFAULT_LISTING, "c2").map((p) => p.id)).toEqual(["b"]);
  });

  it("filtra por stock, oferta y material", () => {
    expect(
      applyListing(items, { ...DEFAULT_LISTING, enStock: true }, null).map((p) => p.id),
    ).toEqual(["a", "c"]);
    expect(
      applyListing(items, { ...DEFAULT_LISTING, enOferta: true }, null).map((p) => p.id),
    ).toEqual(["c"]);
    expect(
      applyListing(items, { ...DEFAULT_LISTING, material: "Cuero" }, null).map((p) => p.id),
    ).toEqual(["a", "c"]);
  });

  it("ordena por precio y nombre sin mutar la lista original", () => {
    expect(
      applyListing(items, { ...DEFAULT_LISTING, orden: "precio-asc" }, null).map((p) => p.id),
    ).toEqual(["b", "c", "a"]);
    expect(
      applyListing(items, { ...DEFAULT_LISTING, orden: "precio-desc" }, null).map((p) => p.id),
    ).toEqual(["a", "c", "b"]);
    expect(
      applyListing(items, { ...DEFAULT_LISTING, orden: "nombre" }, null).map((p) => p.id),
    ).toEqual(["b", "c", "a"]);
    expect(items.map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("mantiene el orden original en 'novedades'", () => {
    expect(applyListing(items, DEFAULT_LISTING, null).map((p) => p.id)).toEqual(["a", "b", "c"]);
  });
});

describe("helpers", () => {
  it("lista materiales únicos ordenados", () => {
    expect(listingMaterials(items)).toEqual(["Cuero"]);
  });

  it("detecta filtros activos", () => {
    expect(hasActiveFilters(DEFAULT_LISTING)).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_LISTING, enOferta: true })).toBe(true);
  });
});
