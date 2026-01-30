import { Badge } from "~/components/ui/badge";
import { useRef, useState, useEffect } from "react";

/**
 * Badge container component for displaying badges in a single-line with overflow handling
 *
 * @example
 * ```tsx
 * <BadgeContainer items={["React", "TypeScript", "Node.js"]} />
 * ```
 */

// typescript usage
export interface BadgeContainerProps {
  items: string[];
  className?: string;
}

function BadgeContainer({ items, className }: BadgeContainerProps) { // typescript usage
  const containerRef = useRef<HTMLDivElement>(null); // typescript usage
  const [visibleItems, setVisibleItems] = useState<string[]>([]);
  const [hiddenCount, setHiddenCount] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const calculateVisibleItems = () => {
      const container = containerRef.current;
      if (!container) return;

      // Reset to measure fresh
      setVisibleItems([]);
      setHiddenCount(0);

      // Create temporary badge elements to measure widths
      let totalWidth = 0;
      const containerWidth = container.clientWidth;
      const badgeGap = 6; // gap-1.5 in pixels

      // Create a temporary badge to measure "+X" width
      const counterBadge = document.createElement("div");
      counterBadge.className = "temp-badge";
      counterBadge.style.position = "absolute";
      counterBadge.style.visibility = "hidden";
      counterBadge.style.whiteSpace = "nowrap";
      counterBadge.textContent = "+99";
      document.body.appendChild(counterBadge);
      const counterWidth = counterBadge.offsetWidth + 20; // Add padding
      document.body.removeChild(counterBadge);

      // Calculate how many badges can fit
      let availableWidth = containerWidth - counterWidth;
      let visibleCount = 0;

      for (let i = 0; i < items.length; i++) {
        // Create temp badge to measure width
        const tempBadge = document.createElement("div");
        tempBadge.className = "temp-badge";
        tempBadge.style.position = "absolute";
        tempBadge.style.visibility = "hidden";
        tempBadge.style.whiteSpace = "nowrap";
        tempBadge.textContent = items[i];
        document.body.appendChild(tempBadge);

        const badgeWidth = tempBadge.offsetWidth + 10; // Add padding
        document.body.removeChild(tempBadge);

        if (totalWidth + badgeWidth <= availableWidth) {
          totalWidth += badgeWidth + badgeGap;
          visibleCount++;
        } else {
          break;
        }
      }

      // If all items fit, don't show counter
      if (visibleCount >= items.length) {
        setVisibleItems(items);
        setHiddenCount(0);
      } else {
        setVisibleItems(items.slice(0, visibleCount));
        setHiddenCount(items.length - visibleCount);
      }
    };

    calculateVisibleItems();

    // Recalculate on resize
    const handleResize = () => calculateVisibleItems();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [items]);

  return (
    <div
      ref={containerRef}
      className={`flex items-center overflow-hidden ${className || ""}`}
    >
      {visibleItems.map((item, index) => (
        <Badge
          key={index}
          variant="outline"
          className="mr-1.5 rounded-full bg-gray-100 px-2 py-1 text-xs whitespace-nowrap"
        >
          {item}
        </Badge>
      ))}
      {hiddenCount > 0 && (
        <Badge
          variant="outline"
          className="flex-shrink-0 rounded-full bg-gray-100 px-2 py-1 text-xs whitespace-nowrap"
        >
          +{hiddenCount}
        </Badge>
      )}
    </div>
  );
}

export default BadgeContainer;
