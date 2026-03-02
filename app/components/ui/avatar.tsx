import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";

import { cn } from "~/lib/utils";

/**
 * Avatar container component built on Radix UI Avatar
 *
 * @example
 * ```tsx
 * <Avatar>
 *   <AvatarImage src="https://example.com/image.jpg" alt="User" />
 *   <AvatarFallback>JD</AvatarFallback>
 * </Avatar>
 * ```
 */
function Avatar({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "bg-background relative flex size-8 shrink-0 cursor-pointer overflow-hidden rounded-full",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Avatar image component
 *
 * @example
 * ```tsx
 * <AvatarImage src="/user.jpg" alt="User" />
 * ```
 */
function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  );
}

/**
 * Avatar fallback component displayed when image fails to load
 *
 * @example
 * ```tsx
 * <AvatarFallback>JD</AvatarFallback>
 * ```
 */
function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "bg-foreground text-background flex size-full items-center justify-center rounded-full",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback };
