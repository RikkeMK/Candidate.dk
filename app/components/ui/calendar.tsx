import * as React from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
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
        month: "space-y-4",
        caption: "relative flex items-center justify-center px-10 pt-1",
        caption_label: "text-sm font-medium",
        nav: "absolute inset-x-0 top-4 flex items-center justify-between",
        button: "!rounded-full",
        nav_button:
          "rounded-full p-1 opacity-100 shadow-xs border hover:bg-background hover:text-foreground",

        nav_button_previous: "absolute left-0",
        nav_button_next: "absolute right-0",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground w-8 rounded-md text-[0.8rem] font-normal",
        row: "mt-2 flex w-full",
        cell: cn(
          "relative h-8 w-8 p-0 text-center text-sm focus-within:relative focus-within:z-20",
          props.mode === "range" &&
            "[&:has(>.day-range-start)]:rounded-l-md [&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:bg-accent [&:has(>.day-range-end)]:bg-accent [&:has(>.day-range-middle)]:bg-accent first:[&:has(>.day-range-middle)]:rounded-l-md last:[&:has(>.day-range-middle)]:rounded-r-md",
        ),
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "size-8 rounded-full p-0 font-normal aria-selected:opacity-100",
        ),
        day_range_start: "day-range-start !bg-blue !text-white",
        day_range_end: "day-range-end !bg-blue !text-white",
        day_selected:
          props.mode === "range"
            ? "bg-transparent text-foreground hover:bg-transparent hover:text-foreground"
            : "bg-blue text-white hover:bg-blue hover:text-white",
        day_today: "bg-accent text-accent-foreground",
        day_outside: "text-muted-foreground opacity-50",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle: "day-range-middle bg-transparent text-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ className, ...iconProps }) => (
          <ChevronLeft
            size={20}
            className={cn("text-muted-foreground", className)}
            {...iconProps}
          />
        ),
        IconRight: ({ className, ...iconProps }) => (
          <ChevronRight
            size={20}
            className={cn("text-muted-foreground", className)}
            {...iconProps}
          />
        ),
      }}
      {...props}
    />
  );
}

export { Calendar };
