import { cn } from "~/lib/utils";

// typescript usage
interface Heading2Props {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Simple H2 heading component that accepts a children prop
 *
 * @example
 * ```tsx
 * <Heading2>Custom title</Heading2>
 * <Heading2 className="text-blue mb-6">Custom Title</Heading2>
 * ```
 */
export default function Heading2({ children, className }: Heading2Props) { // typescript usage
  return (
    <h2
      className={cn(
        "mb-2 text-lg font-semibold tracking-tight md:text-xl",
        className,
      )}
    >
      {children}
    </h2>
  );
}
