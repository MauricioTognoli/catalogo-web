"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  PackagePlus,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { deleteProduct } from "@/actions/products";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatPrice } from "@/lib/utils/formatPrice";
import {
  ALL_CATEGORIES,
  PRODUCT_STATUS_FILTERS,
  type ProductStatusFilter,
} from "@/lib/admin/product-filters";
import type { StockState, StockSummary } from "@/lib/stock/availability";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ProductThumbnail } from "@/components/admin/product-thumbnail";
import { InventoryDialog } from "./inventory-dialog";
import { ProductAvailabilitySwitch } from "./product-availability-switch";
import { ProductRowActions } from "./product-row-actions";
import { ProductStockButton } from "./product-stock-button";

export type ProductTableRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  material: string | null;
  available: boolean;
  categoryId: string | null;
  categoryName: string | null;
  imageCount: number;
  coverUrl: string | null;
  stock: number | null;
  sizes: { id: string; label: string; stock: number | null; available: boolean }[];
  stockSummary: StockSummary;
  stockState: StockState;
};

type Category = { id: string; name: string };

const SEARCH_DEBOUNCE_MS = 300;

type FilterState = {
  query: string;
  categoryId: string;
  status: ProductStatusFilter;
  page: number;
};

function buildHref(pathname: string, state: FilterState) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.categoryId !== ALL_CATEGORIES) {
    params.set("categoria", state.categoryId);
  }
  if (state.status !== "todos") params.set("estado", state.status);
  if (state.page > 1) params.set("pagina", String(state.page));
  const search = params.toString();
  return search ? `${pathname}?${search}` : pathname;
}

export function ProductsTable({
  products,
  categories,
  query,
  categoryId,
  status,
  page,
  pageCount,
  filteredTotal,
  overallTotal,
}: {
  products: ProductTableRow[];
  categories: Category[];
  query: string;
  categoryId: string;
  status: ProductStatusFilter;
  page: number;
  pageCount: number;
  filteredTotal: number;
  overallTotal: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [navigating, startNavigation] = useTransition();
  const [queryInput, setQueryInput] = useState(query);
  const [syncedQuery, setSyncedQuery] = useState(query);
  const [inventoryId, setInventoryId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMobile = useIsMobile();

  if (query !== syncedQuery) {
    setSyncedQuery(query);
    setQueryInput(query);
  }

  const inventoryProduct = products.find((product) => product.id === inventoryId);
  const deleteTarget = products.find((product) => product.id === deleteId);

  const hasFilters =
    query !== "" || categoryId !== ALL_CATEGORIES || status !== "todos";

  function navigate(next: Partial<FilterState>) {
    const state: FilterState = {
      query,
      categoryId,
      status,
      page: 1,
      ...next,
    };
    startNavigation(() => {
      router.replace(buildHref(pathname, state), { scroll: false });
    });
  }

  function handleQueryChange(value: string) {
    setQueryInput(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSyncedQuery(value);
      navigate({ query: value.trim() });
    }, SEARCH_DEBOUNCE_MS);
  }

  function clearFilters() {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    setQueryInput("");
    setSyncedQuery("");
    navigate({ query: "", categoryId: ALL_CATEGORIES, status: "todos" });
  }

  if (overallTotal === 0) {
    return (
      <EmptyState
        icon={PackagePlus}
        title="Todavía no cargaste productos"
        description="Creá el primero con nombre y precio, o cargá varios juntos desde una planilla de Excel."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href="/admin/productos/nuevo">
                <PackagePlus />
                Crear producto
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/productos/importar">
                <FileSpreadsheet />
                Importar desde Excel
              </Link>
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <div
      className={navigating ? "space-y-4 opacity-70 transition-opacity" : "space-y-4"}
      aria-busy={navigating}
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={queryInput}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Buscar por nombre, material o categoría"
            aria-label="Buscar productos"
            className="pl-8"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 md:flex">
          <Select
            value={categoryId}
            onValueChange={(value) => navigate({ categoryId: value })}
          >
            <SelectTrigger className="w-full md:w-44" aria-label="Filtrar por categoría">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>Todas las categorías</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(value) =>
              navigate({ status: value as ProductStatusFilter })
            }
          >
            <SelectTrigger className="w-full md:w-44" aria-label="Filtrar por estado">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRODUCT_STATUS_FILTERS.map((filter) => (
                <SelectItem key={filter.value} value={filter.value}>
                  {filter.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex min-h-8 items-center justify-between gap-2 text-sm text-muted-foreground">
        <p aria-live="polite">
          {hasFilters
            ? `${filteredTotal} de ${overallTotal} productos`
            : `${overallTotal} ${overallTotal === 1 ? "producto" : "productos"}`}
        </p>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X />
            Limpiar filtros
          </Button>
        )}
      </div>

      {filteredTotal === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No hay productos que coincidan"
          description="Probá con otra búsqueda o cambiá los filtros."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <>
          {isMobile ? (
          <ul className="divide-y rounded-xl border">
            {products.map((product) => (
              <li key={product.id} className="flex items-center gap-3 p-3">
                <Link
                  href={`/admin/productos/${product.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <ProductThumbnail url={product.coverUrl} className="size-12" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      <span className="tabular-nums">{formatPrice(product.price)}</span>
                      {product.categoryName && ` · ${product.categoryName}`}
                    </p>
                  </div>
                </Link>
                <ProductStockButton
                  productName={product.name}
                  sizeCount={product.sizes.length}
                  summary={product.stockSummary}
                  onAdjust={() => setInventoryId(product.id)}
                />
                <ProductAvailabilitySwitch
                  productId={product.id}
                  productName={product.name}
                  available={product.available}
                />
                <ProductRowActions
                  id={product.id}
                  name={product.name}
                  slug={product.slug}
                  available={product.available}
                  onAdjustStock={() => setInventoryId(product.id)}
                  onDelete={() => setDeleteId(product.id)}
                />
              </li>
            ))}
          </ul>
          ) : (
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="pl-4">Producto</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead className="text-right">Precio</TableHead>
                  <TableHead className="w-32">Stock</TableHead>
                  <TableHead className="w-28">Visible</TableHead>
                  <TableHead className="w-14 pr-4">
                    <span className="sr-only">Acciones</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="pl-4">
                      <Link
                        href={`/admin/productos/${product.id}`}
                        className="flex items-center gap-3 rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        <ProductThumbnail url={product.coverUrl} />
                        <div className="min-w-0">
                          <p className="max-w-xs truncate font-medium hover:underline">
                            {product.name}
                          </p>
                          {product.material && (
                            <p className="max-w-xs truncate text-xs text-muted-foreground">
                              {product.material}
                            </p>
                          )}
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      {product.categoryName ?? (
                        <Badge variant="outline" className="text-muted-foreground">
                          Sin categoría
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatPrice(product.price)}
                    </TableCell>
                    <TableCell>
                      <ProductStockButton
                        productName={product.name}
                        sizeCount={product.sizes.length}
                        summary={product.stockSummary}
                        onAdjust={() => setInventoryId(product.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <ProductAvailabilitySwitch
                        productId={product.id}
                        productName={product.name}
                        available={product.available}
                      />
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <ProductRowActions
                        id={product.id}
                        name={product.name}
                        slug={product.slug}
                        available={product.available}
                        onAdjustStock={() => setInventoryId(product.id)}
                        onDelete={() => setDeleteId(product.id)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}

          {pageCount > 1 && (
            <nav
              aria-label="Paginación"
              className="flex items-center justify-between gap-2"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || navigating}
                onClick={() => navigate({ page: page - 1 })}
              >
                <ChevronLeft />
                Anterior
              </Button>
              <p className="text-sm text-muted-foreground tabular-nums">
                Página {page} de {pageCount}
              </p>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pageCount || navigating}
                onClick={() => navigate({ page: page + 1 })}
              >
                Siguiente
                <ChevronRight />
              </Button>
            </nav>
          )}
        </>
      )}

      {inventoryProduct && (
        <InventoryDialog
          key={inventoryProduct.id}
          product={inventoryProduct}
          open
          onOpenChange={(open) => {
            if (!open) setInventoryId(null);
          }}
        />
      )}
      {deleteTarget && (
        <ConfirmDeleteDialog
          key={deleteTarget.id}
          open
          onOpenChange={(open) => {
            if (!open) setDeleteId(null);
          }}
          title={`¿Eliminar "${deleteTarget.name}"?`}
          description="Se borran también sus fotos y talles. Esta acción no se puede deshacer. Si solo querés sacarlo de la tienda, ocultalo."
          action={deleteProduct}
          fields={{ productId: deleteTarget.id }}
          successMessage="Producto eliminado"
        />
      )}
    </div>
  );
}
