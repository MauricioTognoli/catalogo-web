import { describe, expect, it } from "vitest";
import { paginate, parsePageParam, toProductFacts } from "./product-listing";

describe("paginate", () => {
  const items = Array.from({ length: 120 }, (_, index) => index);

  it("devuelve la primera página por defecto", () => {
    const result = paginate(items, 1, 50);
    expect(result.items).toHaveLength(50);
    expect(result.items[0]).toBe(0);
    expect(result.pageCount).toBe(3);
    expect(result.total).toBe(120);
  });

  it("devuelve el resto en la última página", () => {
    const result = paginate(items, 3, 50);
    expect(result.items).toHaveLength(20);
    expect(result.items[0]).toBe(100);
  });

  it("ajusta páginas fuera de rango", () => {
    expect(paginate(items, 99, 50).page).toBe(3);
    expect(paginate(items, 0, 50).page).toBe(1);
    expect(paginate(items, Number.NaN, 50).page).toBe(1);
  });

  it("una lista vacía tiene una página vacía", () => {
    const result = paginate([], 1, 50);
    expect(result.items).toEqual([]);
    expect(result.pageCount).toBe(1);
    expect(result.page).toBe(1);
  });
});

describe("parsePageParam", () => {
  it("acepta enteros positivos y descarta el resto", () => {
    expect(parsePageParam("4")).toBe(4);
    expect(parsePageParam("0")).toBe(1);
    expect(parsePageParam("-2")).toBe(1);
    expect(parsePageParam("1.5")).toBe(1);
    expect(parsePageParam("abc")).toBe(1);
    expect(parsePageParam(undefined)).toBe(1);
  });
});

describe("toProductFacts", () => {
  const base = {
    id: "p1",
    name: "Anillo",
    material: "Oro",
    available: true,
    stock: 10,
    category_id: "c1",
    category: { name: "Anillos" },
    product_image: [{ id: "i1" }, { id: "i2" }],
    product_size: [],
  };

  it("resume imágenes, categoría y estado de stock", () => {
    expect(toProductFacts(base)).toEqual({
      id: "p1",
      name: "Anillo",
      material: "Oro",
      available: true,
      categoryId: "c1",
      categoryName: "Anillos",
      imageCount: 2,
      stockState: "ok",
    });
  });

  it("marca sin stock cuando ningún talle se puede comprar", () => {
    const facts = toProductFacts({
      ...base,
      product_size: [{ stock: 0, available: true }],
    });
    expect(facts.stockState).toBe("out");
  });

  it("maneja productos sin categoría ni imágenes", () => {
    const facts = toProductFacts({
      ...base,
      category_id: null,
      category: null,
      product_image: [],
      stock: null,
    });
    expect(facts.categoryName).toBeNull();
    expect(facts.imageCount).toBe(0);
    expect(facts.stockState).toBe("untracked");
  });
});
