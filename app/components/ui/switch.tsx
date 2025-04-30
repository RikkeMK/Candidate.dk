import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

/**
 * Switch component for toggling between states
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Switch />
 *
 * // With label
 * <div className="flex items-center space-x-2">
 *   <Switch id="airplane-mode" />
 *   <label htmlFor="airplane-mode">Airplane Mode</label>
 * </div>
 *
 * // Disabled state
 * <Switch disabled />
 *
 * // Default checked
 * <Switch defaultChecked />
 *
 * // Controlled component
 * <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
 * ```
 */

// ...existing code...

const switchVariants = cva(
  "peer inline-flex h-[28px] w-[56px] shrink-0 items-center rounded-full border border-transparent px-[3px] shadow-xs transition-all outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "data-[state=checked]:bg-blue data-[state=unchecked]:bg-input focus-visible:border-ring focus-visible:ring-ring/50 dark:data-[state=unchecked]:bg-input/80",
        destructive:
          "data-[state=checked]:bg-destructive data-[state=unchecked]:bg-input focus-visible:border-ring focus-visible:ring-ring/50 dark:data-[state=unchecked]:bg-input/80",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Switch({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> &
  VariantProps<typeof switchVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : SwitchPrimitive.Root;

  return (
    <Comp
      data-slot="switch"
      className={cn(switchVariants({ variant, className }))}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-background dark:data-[state=unchecked]:bg-foreground dark:data-[state=checked]:bg-primary-foreground pointer-events-none block h-[22px] w-[22px] rounded-full ring-0 transition-transform data-[state=checked]:translate-x-[28px] data-[state=unchecked]:translate-x-0",
        )}
      />
    </Comp>
  );
}

export { Switch, switchVariants };
