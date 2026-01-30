import { cn } from "~/lib/utils";

// typescript usage
interface Heading3Props {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Simple H3 heading component that accepts a children prop
 *
 * @example
 * ```tsx
 * <Heading3>Custom title</Heading3>
 * <Heading3 className="text-blue mb-6">Custom Title</Heading3>
 * ```
 */
export default function Heading3({ children, className }: Heading3Props) { // typescript usage
  return (
    <h3
      className={cn(
        "text-base font-medium tracking-tight md:text-lg",
        className,
      )}
    >
      {children}
    </h3>
  );
}
