import { describe, expect, it } from "vitest";
import { categoryImageUrl } from "./category-image";

const products = [
  { categoryId: "c2", mainImageUrl: "otra.jpg" },
  { categoryId: "c1", mainImageUrl: null },
  { categoryId: "c1", mainImageUrl: "ultimo.jpg" },
  { categoryId: "c1", mainImageUrl: "viejo.jpg" },
];

describe("categoryImageUrl", () => {
  it("prefiere la imagen cargada en la categoría", () => {
    expect(categoryImageUrl({ id: "c1", image_url: "propia.jpg" }, products)).toBe(
      "propia.jpg",
    );
  });

  it("usa la imagen del último producto de la categoría que tenga foto", () => {
    expect(categoryImageUrl({ id: "c1", image_url: null }, products)).toBe("ultimo.jpg");
  });

  it("devuelve null si no hay imagen ni productos con foto", () => {
    expect(categoryImageUrl({ id: "c3", image_url: null }, products)).toBeNull();
  });
});
