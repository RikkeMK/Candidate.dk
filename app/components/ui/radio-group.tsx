import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

const radioGroupVariants = cva("flex", {
  variants: {
    layout: {
      default: "gap-2 flex-wrap",
      segmented: "w-full rounded-full overflow-hidden border divide-x",
    },
  },
  defaultVariants: {
    layout: "default",
  },
});

const radioGroupItemVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap  text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 outline-none",
  {
    variants: {
      variant: {
        default:
          "rounded-md border bg-blue shadow-xs hover:bg-accent dark:bg-input/30 dark:hover:bg-input/50 data-[state=checked]:border-primary data-[state=checked]:ring-2 data-[state=checked]:ring-primary/20",
        outline:
          "rounded-md border-2 bg-background data-[state=checked]:border-primary data-[state=checked]:ring-2 data-[state=checked]:ring-primary/20",
        ghost:
          "rounded-md hover:bg-accent hover:text-accent-foreground data-[state=checked]:bg-primary/10 data-[state=checked]:text-primary",
        solid:
          "rounded-md data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        activefilter:
          "rounded-none bg-blue border-0 shadow-none bg-transparent hover:bg-accent/30 data-[state=checked]:bg-blue data-[state=checked]:text-primary-foreground data-[state=checked]:ring-0 data-[state=checked]:hover:bg-blue",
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
        "flex-1 text-center h-full",
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  );
});
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;

export { RadioGroup, RadioGroupItem, radioGroupItemVariants };
