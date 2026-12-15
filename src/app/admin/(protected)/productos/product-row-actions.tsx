"use client";

import Link from "next/link";
import {
  Boxes,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ProductRowActions({
  id,
  name,
  slug,
  available,
  onAdjustStock,
  onDelete,
}: {
  id: string;
  name: string;
  slug: string;
  available: boolean;
  onAdjustStock: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={`Acciones para ${name}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem asChild>
          <Link href={`/admin/productos/${id}`}>
            <Pencil />
            Editar
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onAdjustStock}>
          <Boxes />
          Ajustar stock
        </DropdownMenuItem>
        {available && (
          <DropdownMenuItem asChild>
            <a
              href={`/productos/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink />
              Ver en la tienda
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
