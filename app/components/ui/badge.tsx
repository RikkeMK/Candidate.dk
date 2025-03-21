import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "~/lib/utils";

/*===============================================
=          Badge component, used for tags

Default variant: black text, black border
Secondary variant: blue text, blue border
Destructive variant: red text, red border
Outline variant: same as default variant, but without border

=
===============================================*/

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border-2 px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default: "border-foreground text-foreground",
        secondary: "border-blue text-blue",
        destructive:
          "bg-destructive text-white dark:bg-destructive/70 border-destructive",
        outline: "text-foreground border-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/**
 * Badge component for displaying short status text or tags
 *
 * @example
 * ```tsx
 * // Default badge
 * <Badge>New</Badge>
 *
 * // Badge variants
 * <Badge variant="default">Default</Badge>
 * <Badge variant="secondary">Secondary</Badge>
 * <Badge variant="destructive">Error</Badge>
 * <Badge variant="outline">Outline</Badge>
 *
 * // Badge with icon
 * <Badge>
 *   <CheckIcon />
 *   Completed
 * </Badge>
 * ```
 */
function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
