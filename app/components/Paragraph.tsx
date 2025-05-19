import { cn } from "~/lib/utils";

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
export default function Paragraph({ children, className }: ParagraphProps) {
  return (
    <p
      className={cn(
        "text-foreground text-sm tracking-tight md:text-base",
        className,
      )}
    >
      {children}
    </p>
  );
}
