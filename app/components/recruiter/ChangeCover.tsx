import { Link } from "react-router";
import { Camera } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface ChangeCoverProps {
  to: string;
  title?: string;
  withBackground?: boolean;
  className?: string;
}

export const ChangeCover = ({
  to,
  title,
  withBackground = false,
  className,
}: ChangeCoverProps) => {
  if (withBackground) {
    return (
      <Link
        to={to}
        title={title}
        className={cn(
          "inline-block transition-all hover:text-black dark:hover:text-white",
          className,
        )}
      >
        <Button
          variant="secondary"
          size="icon"
          className="rounded-full shadow-lg"
        >
          <Camera className="h-4 w-4" />
        </Button>
      </Link>
    );
  }

  return (
    <Link
      to={to}
      title={title}
      className={cn(
        "inline-block transition-all hover:text-black dark:hover:text-white",
        className,
      )}
    >
      <Camera />
    </Link>
  );
};
