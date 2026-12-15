import type { Metadata } from "next";
import Link from "next/link";
import { FileSpreadsheet, PackagePlus } from "lucide-react";
import { getCurrentBusiness } from "@/lib/business/getCurrentBusiness";
import { createClient } from "@/lib/supabase/server";
import {
  ALL_CATEGORIES,
  filterProducts,
  parseStatusFilter,
} from "@/lib/admin/product-filters";
import {
  PRODUCTS_PAGE_SIZE,
  loadProductFacts,
  paginate,
  parsePageParam,
} from "@/lib/admin/product-listing";
import { summarizeStock } from "@/lib/stock/availability";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { BusinessRequired } from "@/components/admin/business-required";
import { ProductsTable, type ProductTableRow } from "./products-table";

export const metadata: Metadata = {
  title: "Productos",
};

type ProductListRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  material: string | null;
  available: boolean;
  stock: number | null;
  category_id: string | null;
  category: { name: string } | null;
  product_image: { url: string; position: number }[];
  product_size: {
    id: string;
    label: string;
    stock: number | null;
    available: boolean;
    position: number;
  }[];
};

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function ProductosPage({
  searchParams,
}: PageProps<"/admin/productos">) {
  const business = await getCurrentBusiness();

  if (!business) {
    return (
      <>
        <PageHeader title="Productos" />
        <BusinessRequired description="Necesitás configurar tu negocio antes de cargar productos." />
      </>
    );
  }

  const supabase = await createClient();
  const [facts, { data: categories, error: categoriesError }, params] =
    await Promise.all([
      loadProductFacts(supabase, business.id),
      supabase
        .from("category")
        .select("id, name")
        .eq("business_id", business.id)
        .order("position", { ascending: true }),
      searchParams,
    ]);

  if (categoriesError) {
    throw categoriesError;
  }

  const query = firstParam(params.q);
  const categoryParam = firstParam(params.categoria);
  const categoryId = categories.some((category) => category.id === categoryParam)
    ? categoryParam
    : ALL_CATEGORIES;
  const status = parseStatusFilter(firstParam(params.estado));

  const filtered = filterProducts(facts, { query, categoryId, status });
  const pageData = paginate(
    filtered,
    parsePageParam(firstParam(params.pagina)),
    PRODUCTS_PAGE_SIZE,
  );
  const pageIds = pageData.items.map((item) => item.id);

  let rows: ProductTableRow[] = [];

  if (pageIds.length > 0) {
    const { data: products, error: productsError } = await supabase
      .from("product")
      .select(
        "id, name, slug, price, material, available, stock, category_id, category:category_id(name), product_image(url, position), product_size(id, label, stock, available, position)",
      )
      .eq("business_id", business.id)
      .in("id", pageIds)
      .returns<ProductListRow[]>();

    if (productsError) {
      throw productsError;
    }

    const byId = new Map(products.map((product) => [product.id, product]));

    rows = pageIds.flatMap((id) => {
      const product = byId.get(id);
      if (!product) return [];

      const sizes = [...product.product_size]
        .sort((a, b) => a.position - b.position)
        .map(({ id: sizeId, label, stock, available }) => ({
          id: sizeId,
          label,
          stock,
          available,
        }));
      const stockSummary = summarizeStock({ stock: product.stock, sizes });

      return [
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          material: product.material,
          available: product.available,
          categoryId: product.category_id,
          categoryName: product.category?.name ?? null,
          imageCount: product.product_image.length,
          coverUrl:
            [...product.product_image].sort((a, b) => a.position - b.position)[0]
              ?.url ?? null,
          stock: product.stock,
          sizes,
          stockSummary,
          stockState: stockSummary.state,
        },
      ];
    });
  }

  return (
    <>
      <PageHeader
        title="Productos"
        description="Todo lo que ofrecés en la tienda. Los ocultos no se muestran a tus clientes."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/admin/productos/importar">
                <FileSpreadsheet />
                Importar productos
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/productos/nuevo">
                <PackagePlus />
                Nuevo producto
              </Link>
            </Button>
          </>
        }
      />

      <ProductsTable
        products={rows}
        categories={categories}
        query={query}
        categoryId={categoryId}
        status={status}
        page={pageData.page}
        pageCount={pageData.pageCount}
        filteredTotal={pageData.total}
        overallTotal={facts.length}
      />
    </>
  );
}
