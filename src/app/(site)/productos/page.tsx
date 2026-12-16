import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicBusiness } from "@/lib/catalog/business";
import { getPublicCategories } from "@/lib/catalog/categories";
import { categoryImageUrl } from "@/lib/catalog/category-image";
import { getPublicProducts } from "@/lib/catalog/products";
import {
  applyListing,
  hasActiveFilters,
  listingHref,
  listingMaterials,
  parseListingParams,
  DEFAULT_LISTING,
} from "@/lib/catalog/product-listing";
import { firstPresent, logoShareImage, pageMetadata } from "@/lib/seo/metadata";
import { getSiteUrl } from "@/lib/seo/site-url";
import { breadcrumbJsonLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductGrid } from "@/components/catalog/product-grid";
import { OfferRefresher } from "@/components/catalog/offer-refresher";
import { CategoryCircles } from "@/components/catalog/category-circles";
import { ListingToolbar } from "@/components/catalog/listing-toolbar";
import { STORE_CONTAINER } from "@/components/catalog/store-section";

type ProductosPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: ProductosPageProps): Promise<Metadata> {
  const business = await getPublicBusiness();
  if (!business) return {};

  const params = parseListingParams(await searchParams);
  const isFiltered =
    params.categoria !== null ||
    params.orden !== DEFAULT_LISTING.orden ||
    hasActiveFilters(params);

  const products = await getPublicProducts(business.id);
  const productWithImage = products.find((product) => product.mainImageUrl);

  return {
    ...pageMetadata({
      title: "Todos los productos",
      description: `Mirá todo el catálogo de ${business.name}: ${products.length} ${products.length === 1 ? "producto" : "productos"}. Hacé tu pedido por WhatsApp.`,
      path: "/productos",
      siteName: business.name,
      image: firstPresent(
        productWithImage
          ? { url: productWithImage.mainImageUrl!, alt: productWithImage.name }
          : null,
        logoShareImage(business),
      ),
    }),
    ...(isFiltered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ProductosPage({ searchParams }: ProductosPageProps) {
  const business = await getPublicBusiness();

  if (!business) {
    notFound();
  }

  const params = parseListingParams(await searchParams);

  const [categories, products] = await Promise.all([
    getPublicCategories(business.id),
    getPublicProducts(business.id),
  ]);

  const selectedCategory =
    categories.find((category) => category.slug === params.categoria) ?? null;
  const visible = applyListing(products, params, selectedCategory?.id ?? null);

  const circles = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    imageUrl: categoryImageUrl(category, products),
  }));

  const filtered = hasActiveFilters(params);

  return (
    <div className={`${STORE_CONTAINER} space-y-6 py-8 md:space-y-8 md:py-12`}>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: "Inicio", path: "/" },
            { name: "Todos los productos", path: "/productos" },
          ],
          getSiteUrl(),
        )}
      />

      <div className="flex items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-brand md:text-4xl">
          {selectedCategory?.name ?? "Catálogo"}
        </h1>
        <p className="shrink-0 pb-1 text-sm text-zinc-600">
          {visible.length} {visible.length === 1 ? "producto" : "productos"}
        </p>
      </div>

      {circles.length > 0 && <CategoryCircles categories={circles} params={params} />}

      <div className="mx-auto max-w-xl">
        <ListingToolbar params={params} materials={listingMaterials(products)} />
      </div>

      {visible.length === 0 ? (
        <div className="space-y-3 py-10 text-center">
          <p className="text-zinc-600">
            {filtered || selectedCategory
              ? "No encontramos productos con esos filtros."
              : "Todavía no hay productos disponibles."}
          </p>
          {(filtered || selectedCategory) && (
            <Link
              href={listingHref({})}
              className="inline-block text-sm font-medium text-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Ver todos los productos
            </Link>
          )}
        </div>
      ) : (
        <>
          <ProductGrid products={visible} priorityCount={4} />
          <OfferRefresher endsAt={visible.map((product) => product.offerEndsAt)} />
        </>
      )}
    </div>
  );
}
