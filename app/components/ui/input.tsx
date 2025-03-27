import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { SearchIcon } from "lucide-react";

import { cn } from "~/lib/utils";

/*===============================================
=  Input component currently 2 varriants: default and search

Default variant: white background, black text
Search variant: white background, black text, blue border

=
===============================================*/

const inputVariants = cva(
  "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-all outline-none file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-blue-400 focus-visible:ring-blue-200/30 focus-visible:ring-[2px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      size: {
        default: "h-9 w-full file:h-7",
        sm: "h-8 w-full rounded-md text-xs file:h-6",
        lg: "h-10 w-full rounded-md text-base file:h-8",
      },
      variant: {
        default: "bg-white border-1 border-[##6b7280]",

        search:
          "block h-full w-full rounded-full bg-white dark:bg-slate-900 p-4 pl-10 text-sm text-black dark:text-secondary  focus:ring-primary md:h-[60px]",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
    },
  },
);

/**
 * Input component with multiple variants and sizes
 *
 * @example
 * ```tsx
 * // Default input
 * <Input placeholder="Enter text" />
 *
 * // Search input with icon
 * <Input variant="search" placeholder="Search..." />
 *
 * // Different sizes
 * <Input size="sm" placeholder="Small input" />
 * <Input size="lg" placeholder="Large input" />
 * ```
 */
function Input({
  className,
  type,
  size,
  variant,
  ...props
}: React.ComponentProps<"input"> & VariantProps<typeof inputVariants>) {
  const isSearch = variant === "search";

  return (
    <div className={isSearch ? "relative w-full" : undefined}>
      {isSearch && (
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
      )}
      <input
        type={type}
        data-slot="input"
        className={cn(inputVariants({ size, variant, className }))}
        {...props}
      />
    </div>
  );
}

export { Input, inputVariants };
