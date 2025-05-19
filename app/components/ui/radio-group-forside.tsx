import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

/**
 * Radio group component with customizable layouts and variants
 * @description Designed to have a filter layout for the homepage.
 * The default layout is not styled by default.
 *
 * @example
 * ```tsx
 * <RadioGroup defaultValue="interns" layout="filter" className="h-10">
 *   <RadioGroupItem value="interns" variant="activefilter">
 *     Interns
 *   </RadioGroupItem>
 *   <RadioGroupItem value="part-time" variant="activefilter">
 *     Part Time
 *   </RadioGroupItem>
 *   <RadioGroupItem value="full-time" variant="activefilter">
 *     Full Time
 *   </RadioGroupItem>
 * </RadioGroup>
 * ```
 * @note Be sure to replace hardcoded values with dynamic values from the database.
 */

const radioGroupVariants = cva("flex", {
  variants: {
    layout: {
      default: "gap-2 flex-wrap",
      filter: "w-full rounded-full overflow-hidden border ",
    },
  },
  defaultVariants: {
    layout: "default",
  },
});

const radioGroupItemVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap  text-sm font-medium transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 outline-none",
  {
    variants: {
      variant: {
        default:
          "rounded-md border bg-blue  hover:bg-accent dark:bg-input/30 dark:hover:bg-input/50 data-[state=checked]:border-primary data-[state=checked]:ring-2 data-[state=checked]:ring-primary/20",

        activefilter:
          "text-lg rounded-none bg-blue border-0 shadow-xs bg-transparent hover:bg-accent/30 data-[state=checked]:bg-blue border-none data-[state=checked]:text-primary-foreground data-[state=checked]:ring-0 data-[state=checked]:hover:bg-primary border-none",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3",
        lg: "h-10 px-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/**
 * Radio group component with customizable layouts and variants.
 * @description Designed to have a filter layout for the homepage.
 * The default layout is not styled by default.
 *
 * @example
 * ```tsx
 * <RadioGroup defaultValue="interns" layout="filter" className="h-10">
 *   <RadioGroupItem value="interns" variant="activefilter">
 *     Interns
 *   </RadioGroupItem>
 *   <RadioGroupItem value="part-time" variant="activefilter">
 *     Part Time
 *   </RadioGroupItem>
 *   <RadioGroupItem value="full-time" variant="activefilter">
 *     Full Time
 *   </RadioGroupItem>
 * </RadioGroup>
 * ```
 * @note Be sure to replace hardcoded values with dynamic values from the database.
 */
const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root> &
    VariantProps<typeof radioGroupVariants>
>(({ className, layout, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Root
      className={cn(radioGroupVariants({ layout, className }))}
      {...props}
      ref={ref}
    />
  );
});
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;

/**
 * Individual radio item within a RadioGroup.
 *
 * @example
 * ```tsx
 * <RadioGroupItem value="option" variant="activefilter">
 *   Option Label
 * </RadioGroupItem>
 * ```
 */
const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> &
    VariantProps<typeof radioGroupItemVariants>
>(({ className, variant, size, children, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        radioGroupItemVariants({ variant, size, className }),
        "h-full flex-1 border-l-1 text-center",
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  );
});
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;

export { RadioGroup, RadioGroupItem, radioGroupItemVariants };
