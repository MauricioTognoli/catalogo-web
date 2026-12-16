import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { StoreImage } from "./store-image";
import { LinkPendingIndicator } from "./link-pending-indicator";
import { DEFAULT_LISTING, listingHref, type ListingParams } from "@/lib/catalog/product-listing";
import { cn } from "@/lib/utils/cn";

export type CategoryCircle = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
};

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand";

function Circle({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="shrink-0">
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn("group flex w-20 flex-col items-center gap-2 md:w-24", FOCUS_CLASS)}
      >
        <span
          className={cn(
            "relative flex size-16 items-center justify-center overflow-hidden rounded-full bg-cream ring-offset-2 transition md:size-20",
            active
              ? "ring-2 ring-brand"
              : "ring-1 ring-zinc-200 group-hover:ring-brand/60",
          )}
        >
          {children}
          <LinkPendingIndicator variant="badge" className="absolute" />
        </span>
        <span
          className={cn(
            "text-center text-xs leading-tight font-medium tracking-wide transition-colors",
            active ? "text-brand" : "text-zinc-700 group-hover:text-brand",
          )}
        >
          {label}
        </span>
      </Link>
    </li>
  );
}

export function CategoryCircles({
  categories,
  params,
  label = "Filtrar por categoría",
  allHref,
  categoryHref,
  className,
}: {
  categories: CategoryCircle[];
  params?: ListingParams;
  label?: string;
  allHref?: string;
  categoryHref?: (slug: string) => string;
  className?: string;
}) {
  const filterParams = params ?? { ...DEFAULT_LISTING };

  return (
    <nav aria-label={label} className={className}>
      <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 py-2 md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
        <Circle
          href={allHref ?? listingHref({ ...filterParams, categoria: null })}
          label="Todos"
          active={params !== undefined && params.categoria === null}
        >
          <LayoutGrid className="size-6 text-brand" aria-hidden="true" />
        </Circle>

        {categories.map((category) => (
          <Circle
            key={category.id}
            href={
              categoryHref?.(category.slug) ??
              listingHref({ ...filterParams, categoria: category.slug })
            }
            label={category.name}
            active={params !== undefined && params.categoria === category.slug}
          >
            {category.imageUrl ? (
              <StoreImage
                src={category.imageUrl}
                alt=""
                fill
                sizes="96px"
                compact
                className="object-cover transition duration-300 group-hover:scale-105"
              />
            ) : (
              <span
                aria-hidden="true"
                className="font-serif text-2xl text-brand"
              >
                {category.name.charAt(0).toUpperCase()}
              </span>
            )}
          </Circle>
        ))}
      </ul>
    </nav>
  );
}
