import { cn } from "~/lib/utils";

// typescript usage
interface ParagraphProps {
  className?: string;
  children: React.ReactNode;
}

/**
 * Simple paragraph component that accepts a children prop
 *
 * @example
 * ```tsx
 * <Paragraph>Custom title</Paragraph>
 * <Paragraph className="text-blue mb-6">Custom Title</Paragraph>
 * ```
 */
export default function Paragraph({ children, className }: ParagraphProps) { // typescript usage
  return (
    <p className={cn("text-foreground text-sm tracking-tight", className)}>
      {children}
    </p>
  );
}
