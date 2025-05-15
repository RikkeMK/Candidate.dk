import { cn } from "~/lib/utils";

interface ParagraphProps {
  text: string;
  className?: string;
}

/**
 * Simple paragraph component that accepts a title prop
 *
 * @example
 * ```tsx
 * <Paragraph title="Page Title" />
 * <Paragraph title="Custom Title" className="text-blue mb-6" />
 * ```
 */
export default function Paragraph({ text, className }: ParagraphProps) {
  return (
    <p
      className={cn(
        "text-foreground text-sm tracking-tight md:text-base",
        className,
      )}
    >
      {text}
    </p>
  );
}
