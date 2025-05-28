import * as React from "react";
import { addDays, addMonths, format, startOfMonth } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";

export function AdminDatePicker({
  className,
}: React.HTMLAttributes<HTMLDivElement>) {
  // Set default range to 1 week (last 7 days up to today)
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: addDays(new Date(), -7),
    to: new Date(),
  });

  const [activeButton, setActiveButton] = React.useState<string>("7days");

  // Get the current date
  const today = new Date();

  // Calculate the starting month to display (current month)
  const currentMonth = startOfMonth(today);

  // Calculate the previous month to display
  // This ensures the calendar starts with the previous month visible
  const previousMonth = addMonths(currentMonth, -1);

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              "font-base flex w-auto min-w-65 flex-row justify-start gap-2 rounded-md bg-transparent text-left text-sm",
              !date && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, yyyy")} –{" "}
                  {format(date.to, "LLL dd, yyyy")}
                </>
              ) : (
                format(date.from, "LLL dd, yyyy")
              )
            ) : (
              <span>All time</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="border-b-accent flex gap-2 border-b p-4">
            <Button
              size="sm"
              variant={activeButton === "7days" ? "default" : "outline"}
              onClick={() => {
                setDate({ from: addDays(new Date(), -7), to: new Date() });
                setActiveButton("7days");
              }}
            >
              7 days
            </Button>
            <Button
              size="sm"
              variant={activeButton === "1month" ? "default" : "outline"}
              onClick={() => {
                setDate({ from: addMonths(new Date(), -1), to: new Date() });
                setActiveButton("1month");
              }}
            >
              1 month
            </Button>
            <Button
              size="sm"
              variant={activeButton === "3months" ? "default" : "outline"}
              onClick={() => {
                setDate({ from: addMonths(new Date(), -3), to: new Date() });
                setActiveButton("3months");
              }}
            >
              3 months
            </Button>
            <Button
              size="sm"
              variant={activeButton === "alltime" ? "default" : "outline"}
              onClick={() => {
                setDate(undefined);
                setActiveButton("alltime");
              }}
            >
              All time
            </Button>
          </div>
          <Calendar
            initialFocus
            weekStartsOn={1}
            mode="range"
            defaultMonth={previousMonth}
            selected={date}
            onSelect={(newDate) => {
              // Ensure the selected end date is not after today
              if (newDate?.to && newDate.to > today) {
                newDate.to = today;
              }
              setDate(newDate);
              // If user manually selects dates, deselect any active preset button
              if (newDate && activeButton) {
                setActiveButton("");
              }
            }}
            numberOfMonths={2}
            toDate={today} // Restrict selection to today and earlier
            disabled={{ after: today }} // Double-ensure no future dates can be selected
            fixedWeeks // Keep consistent calendar height
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
