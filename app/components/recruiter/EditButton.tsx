import { Link } from "react-router";
import { Edit2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface EditButtonProps {
  to: string;
  title?: string;
  withBackground?: boolean;
  className?: string;
  [key: string]: any;
}

export const EditButton = ({
  to,
  title,
  withBackground = false,
  className,
  ...props
}: EditButtonProps) => {
  if (withBackground) {
    return (
      <Link
        to={to}
        title={title}
        className={cn(
          "inline-block transition-all hover:text-black dark:hover:text-white",
          className,
        )}
        {...props}
      >
        <Button
          variant="secondary"
          size="icon"
          className="rounded-full shadow-lg"
        >
          <Edit2 className="h-4 w-4" />
        </Button>
      </Link>
    );
  }

  return (
    <Link
      to={to}
      title={title}
      className={cn(
        "inline-block opacity-60 transition-all hover:text-black hover:opacity-100 dark:hover:text-white",
        className,
      )}
      {...props}
    >
      <Edit2 />
    </Link>
  );
};
