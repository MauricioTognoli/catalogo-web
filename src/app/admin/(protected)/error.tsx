"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/admin/empty-state";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin] error al cargar la sección", {
      message: error.message,
      digest: error.digest,
      error,
    });
  }, [error]);

  return (
    <EmptyState
      icon={TriangleAlert}
      title="No pudimos cargar esta sección"
      description={
        error.digest
          ? `Puede ser un problema de conexión. Probá de nuevo en unos segundos. Código de referencia: ${error.digest}`
          : "Puede ser un problema de conexión. Probá de nuevo en unos segundos."
      }
      action={<Button onClick={reset}>Reintentar</Button>}
    />
  );
}
