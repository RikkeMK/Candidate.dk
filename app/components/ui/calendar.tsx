import * as React from "react";
import { DayPicker } from "react-day-picker";

import { cn } from "~/lib/utils";
import { buttonVariants } from "~/components/ui/button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const isRangeMode = props.mode === "range";

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "space-y-4",
        month_caption: "relative flex items-center justify-center px-10 pt-1",
        caption_label: "text-sm font-medium",
        nav: "absolute inset-x-0 top-4 z-10 flex items-center justify-between",
        button_previous:
          "absolute left-0 z-10 inline-flex size-8 items-center justify-center rounded-full border p-2 opacity-100 shadow-xs hover:bg-background hover:text-foreground",
        button_next:
          "absolute right-0 z-10 inline-flex size-8 items-center justify-center rounded-full border p-2 opacity-100 shadow-xs hover:bg-background hover:text-foreground",
        chevron: "size-3",
        month_grid: "w-full border-collapse space-y-1",
        weekdays: "flex",
        weekday:
          "text-muted-foreground w-8 rounded-md text-[0.8rem] font-normal",
        week: "mt-2 flex w-full",
        day: cn(
          "relative h-8 w-8 p-0 text-center text-sm focus-within:relative focus-within:z-20",
          isRangeMode &&
            "[&.day-range-start]:rounded-l-md [&.day-range-end]:rounded-r-md [&.day-range-start]:bg-accent [&.day-range-end]:bg-accent [&.day-range-middle]:bg-accent first:[&.day-range-middle]:rounded-l-md last:[&.day-range-middle]:rounded-r-md",
        ),
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "size-8 rounded-full p-0 font-normal",
        ),
        selected:
          "[&>button]:bg-blue [&>button]:text-white [&>button]:hover:bg-blue [&>button]:hover:text-white",
        today:
          "[&>button]:bg-accent [&>button]:text-accent-foreground [&>button]:hover:bg-accent [&>button]:hover:text-accent-foreground",
        outside: "text-muted-foreground opacity-50",
        disabled: "text-muted-foreground opacity-50",
        hidden: "invisible",
        range_start:
          "day-range-start [&>button]:bg-blue [&>button]:text-white [&>button]:hover:bg-blue [&>button]:hover:text-white",
        range_end:
          "day-range-end [&>button]:bg-blue [&>button]:text-white [&>button]:hover:bg-blue [&>button]:hover:text-white",
        range_middle:
          "day-range-middle bg-accent text-black [&>button]:bg-transparent [&>button]:!text-black [&>button]:hover:bg-transparent [&>button]:hover:!text-black",
        ...classNames,
      }}
      {...props}
    />
  );
}

export { Calendar };
