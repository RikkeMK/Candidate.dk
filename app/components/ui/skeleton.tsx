import { cn } from "~/lib/utils";

/**
 * Skeleton component used as a placeholder while content is loading.
 *
 * @param {Object} props - The props for the Skeleton component.
 * @param {string} [props.className] - Additional CSS classes to apply to the skeleton.
 * @param {React.ComponentProps<"div">} props - Additional props for the div element.
 * @returns {JSX.Element} A div element styled as a skeleton placeholder.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
