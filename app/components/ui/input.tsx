import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "~/lib/utils";

const inputVariants = cva(
  "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      size: {
        default: "h-9 w-full file:h-7",
        sm: "h-8 w-full rounded-md text-xs file:h-6",
        lg: "h-10 w-full rounded-md text-base file:h-8",
      },
      variant: {
        default: "",
        outline: "border-2",
        filled: "bg-input/20 dark:bg-input/40",
        underlined: "border-0 border-b-2 rounded-none px-1",
        radio:
          "h-4 w-4 rounded-full border-2 checked:bg-primary checked:border-primary focus:ring-primary",
        chat: "rounded-full pl-4 pr-12 shadow-md border-transparent bg-muted/80 dark:bg-input/60",
        input: "bg-background border-2 shadow-sm hover:border-input/80",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
    },
  },
);

function Input({
  className,
  type,
  size,
  variant,
  ...props
}: React.ComponentProps<"input"> & VariantProps<typeof inputVariants>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ size, variant, className }))}
      {...props}
    />
  );
}

export { Input, inputVariants };
