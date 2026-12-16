type CategoryWithImage = { id: string; image_url: string | null };
type ProductWithImage = { categoryId: string | null; mainImageUrl: string | null };

export function categoryImageUrl(
  category: CategoryWithImage,
  products: ProductWithImage[],
): string | null {
  if (category.image_url) return category.image_url;

  const latest = products.find(
    (product) => product.categoryId === category.id && product.mainImageUrl,
  );

  return latest?.mainImageUrl ?? null;
}
