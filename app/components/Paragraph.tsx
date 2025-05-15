import { cn } from "~/lib/utils";

interface ParagraphProps {
  text: string;
  className?: string;
}

/**
 * Simple paragraph component that accepts a text prop
 *
 * @example
 * ```tsx
 * <Paragraph text="custom body text"/>
 * <Paragraph text="custom body text" className="text-blue mb-6" />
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
