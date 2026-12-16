"use client";

import Image from "next/image";
import { useEffect, useId, useState, type ChangeEvent } from "react";
import { ImageUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const MAX_FILE_SIZE_MB = 5;
const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function CategoryImageField({ imageUrl }: { imageUrl: string | null }) {
  const inputId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setPreviewUrl(null);
      return;
    }

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      toast.error("Formato no permitido. Usá JPG, PNG o WEBP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast.error(`El archivo no puede superar los ${MAX_FILE_SIZE_MB} MB.`);
      event.target.value = "";
      return;
    }

    setRemoved(false);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleRemove() {
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    if (input) input.value = "";
    setPreviewUrl(null);
    setRemoved(true);
  }

  const savedUrl = removed ? null : imageUrl;
  const shownUrl = previewUrl ?? savedUrl;

  return (
    <div className="grid gap-2">
      <Label htmlFor={inputId}>Imagen del filtro</Label>
      <div className="flex items-center gap-4">
        <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Vista previa" className="size-full object-cover" />
          ) : savedUrl ? (
            <Image
              src={savedUrl}
              alt="Imagen actual de la categoría"
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <ImageUp className="size-6 text-muted-foreground" aria-label="Sin imagen" />
          )}
        </div>

        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <label htmlFor={inputId} className="cursor-pointer">
                <ImageUp />
                {shownUrl ? "Reemplazar" : "Subir imagen"}
              </label>
            </Button>
            {shownUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={handleRemove}
              >
                <Trash2 />
                Quitar
              </Button>
            )}
          </div>
          <input
            id={inputId}
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
          {removed && <input type="hidden" name="removeImage" value="1" />}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {shownUrl
          ? `JPG, PNG o WEBP. Máximo ${MAX_FILE_SIZE_MB} MB.`
          : "Sin imagen propia, la tienda usa la foto del último producto cargado en la categoría."}
      </p>
    </div>
  );
}
