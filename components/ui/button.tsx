import * as React from "react";
import { cn } from "@/lib/utils";
// Componente local de estilo shadcn/ui, editable dentro del proyecto.
export function Button({ className, ...props }: React.ComponentProps<"button">) {
 return <button data-slot="button" className={cn("inline-flex items-center justify-center", className)} {...props} />;
}
