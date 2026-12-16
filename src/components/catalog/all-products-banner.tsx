import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/catalog/ui/button";
import { StoreImage } from "./store-image";
import { STORE_CONTAINER } from "./store-section";

export function AllProductsBanner({
  productCount,
  imageUrls,
}: {
  productCount: number;
  imageUrls: string[];
}) {
  return (
    <section aria-labelledby="all-products-heading" className="bg-linear-to-br from-brand via-brand to-zinc-900 text-brand-foreground">
      <div
        className={`${STORE_CONTAINER} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-16 md:py-20`}
      >
        <div className="space-y-5 text-center md:text-left">
          <p className="text-xs font-medium tracking-[0.2em] text-brand-foreground/80 uppercase">
            Todo el catálogo
          </p>
          <h2
            id="all-products-heading"
            className="font-serif text-4xl leading-tight md:text-5xl"
          >
            Encontrá lo que buscás
          </h2>
          <p className="mx-auto max-w-md text-brand-foreground/85 md:mx-0">
            Recorré los {productCount} productos del catálogo, filtrá por categoría y
            ordenalos a tu gusto.
          </p>
          <Button
            asChild
            className="mt-2 bg-white px-10 text-brand hover:bg-cream focus-visible:outline-white"
          >
            <Link href="/productos">
              Ver todo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {imageUrls.length > 0 && (
          <ul
            aria-hidden="true"
            className="flex items-center justify-center -space-x-5 md:justify-end md:-space-x-8"
          >
            {imageUrls.map((url, index) => (
              <li
                key={url}
                className="relative size-24 overflow-hidden rounded-full bg-cream ring-4 ring-white/20 sm:size-28 md:size-36"
                style={{ zIndex: imageUrls.length - index }}
              >
                <StoreImage
                  src={url}
                  alt=""
                  fill
                  sizes="144px"
                  compact
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
