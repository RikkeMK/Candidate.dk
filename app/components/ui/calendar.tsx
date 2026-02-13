import * as React from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "~/lib/utils";
import { buttonVariants } from "~/components/ui/button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "flex flex-col gap-4",
        month_caption: "flex w-full items-center justify-center pt-1",
        caption_label: "text-sm font-medium",
        nav: "pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between",
        button_previous: cn(
          buttonVariants({ variant: "outline" }),
          "pointer-events-auto size-9 bg-background p-0 text-muted-foreground opacity-100 hover:bg-background hover:text-foreground",
        ),
        button_next: cn(
          buttonVariants({ variant: "outline" }),
          "pointer-events-auto size-9 bg-background p-0 text-muted-foreground opacity-100 hover:bg-background hover:text-foreground",
        ),
        month_grid: "w-full border-collapse space-x-1",
        weekdays: "flex",
        weekday:
          "text-muted-foreground w-8 rounded-md text-[0.8rem] font-normal",
        week: "mt-2 flex w-full",
        day: cn(
          "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 aria-selected:bg-accent",
          props.mode === "range"
            ? "[&.day-range-end]:rounded-r-md [&.day-range-start]:rounded-l-md first:[&[aria-selected]]:rounded-l-md last:[&[aria-selected]]:rounded-r-md"
            : "aria-selected:rounded-md",
        ),
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "size-8 p-0 font-normal aria-selected:opacity-100",
        ),
        range_start:
          "day-range-start [&>button]:bg-blue [&>button]:text-primary-foreground",
        range_end:
          "day-range-end [&>button]:bg-blue [&>button]:text-primary-foreground",
        selected:
          "[&:not(.day-range-middle)>button]:bg-blue [&:not(.day-range-middle)>button]:text-white [&:not(.day-range-middle)>button:hover]:bg-blue [&:not(.day-range-middle)>button:hover]:text-white [&:not(.day-range-middle)>button:focus]:bg-blue [&:not(.day-range-middle)>button:focus]:text-white",
        today: "[&>button]:bg-accent [&>button]:text-accent-foreground",
        outside:
          "day-outside text-muted-foreground aria-selected:text-muted-foreground",
        disabled: "text-muted-foreground opacity-50",
        range_middle:
          "day-range-middle aria-selected:bg-accent aria-selected:text-accent-foreground",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ className, orientation, ...iconProps }) => {
          if (orientation === "left") {
            return (
              <ChevronLeft
                className={cn("text-muted-foreground size-4", className)}
                {...iconProps}
              />
            );
          }
          if (orientation === "up") {
            return (
              <ChevronUp
                className={cn("text-muted-foreground size-4", className)}
                {...iconProps}
              />
            );
          }
          if (orientation === "down") {
            return (
              <ChevronDown
                className={cn("text-muted-foreground size-4", className)}
                {...iconProps}
              />
            );
          }
          return (
            <ChevronRight
              className={cn("text-muted-foreground size-4", className)}
              {...iconProps}
            />
          );
        },
      }}
      {...props}
    />
  );
}

export { Calendar };
