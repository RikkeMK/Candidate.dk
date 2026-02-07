import { useState, useEffect } from "react";
import { CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { cn } from "~/lib/utils";
import { useSearchParams } from "react-router";
import {
  DateRangePicker,
  type DateRangePreset,
} from "~/components/ui/date-range-picker";

// Helper functions to replace date-fns
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function formatDate(date: Date, formatStr: string): string {
  if (formatStr === "yyyy-MM-dd") {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  if (formatStr === "LLL dd, yyyy") {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  }

  return date.toLocaleDateString();
}

export function AdminDatePicker({
  className,
}: React.HTMLAttributes<HTMLDivElement>) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Get date parameters from URL (if any)
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  // Set initial date range state - either from URL or default to last 7 days
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    if (fromParam || toParam) {
      return {
        from: fromParam ? new Date(fromParam) : undefined,
        to: toParam ? new Date(toParam) : undefined,
      };
    }
    return { from: addDays(new Date(), -7), to: new Date() };
  });

  // Track which quick-select button is active (7d, 1m, 3m, all time)
  const [activeButton, setActiveButton] = useState<string>(
    // Figure out which button matches the current date range in URL
    getButtonForDateRange(fromParam, toParam),
  );

  // Today's date for calendar restrictions
  const today = new Date();

  // Update URL when date range changes (without page reload)
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);

    // Update or remove "from" parameter
    if (dateRange?.from) {
      newParams.set("from", formatDate(dateRange.from, "yyyy-MM-dd"));
    } else {
      newParams.delete("from");
    }

    // Update or remove "to" parameter
    if (dateRange?.to) {
      newParams.set("to", formatDate(dateRange.to, "yyyy-MM-dd"));
    } else {
      newParams.delete("to");
    }

    // For "all time" selection, remove both parameters
    if (activeButton === "alltime") {
      newParams.delete("from");
      newParams.delete("to");
    }

    // Update URL without causing navigation/reload
    setSearchParams(newParams, { replace: true });
  }, [dateRange, activeButton, searchParams, setSearchParams]);

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              "font-base flex w-auto min-w-65 flex-row justify-start gap-2 rounded-md bg-transparent text-left text-sm",
              !dateRange && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="w-4" />
            {/* Display selected date range or "All time" */}
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {formatDate(dateRange.from, "LLL dd, yyyy")} –{" "}
                  {formatDate(dateRange.to, "LLL dd, yyyy")}
                </>
              ) : (
                formatDate(dateRange.from, "LLL dd, yyyy")
              )
            ) : (
              <span>All time</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="border-b-accent flex gap-2 border-b p-4">
            <Button
              size="xs"
              variant={activeButton === "7days" ? "default" : "outline"}
              onClick={() => {
                setDateRange({ from: addDays(new Date(), -7), to: new Date() });
                setActiveButton("7days");
                setOpen(false);
              }}
            >
              7 days
            </Button>
            <Button
              size="xs"
              variant={activeButton === "1month" ? "default" : "outline"}
              onClick={() => {
                setDateRange({
                  from: addMonths(new Date(), -1),
                  to: new Date(),
                });
                setActiveButton("1month");
                setOpen(false); // Auto-close when selecting a preset
              }}
            >
              1 month
            </Button>
            <Button
              size="xs"
              variant={activeButton === "3months" ? "default" : "outline"}
              onClick={() => {
                setDateRange({
                  from: addMonths(new Date(), -3),
                  to: new Date(),
                });
                setActiveButton("3months");
                setOpen(false);
              }}
            >
              3 months
            </Button>
            <Button
              size="xs"
              variant={activeButton === "alltime" ? "default" : "outline"}
              onClick={() => {
                setDateRange(undefined);
                setActiveButton("alltime");
                setOpen(false);
              }}
            >
              All time
            </Button>
          </div>
          <div className="flex w-full justify-center">
            <Calendar
              initialFocus
              weekStartsOn={1}
              mode="range"
              selected={dateRange}
              onSelect={(newDateRange) => {
                // If only from date is selected, auto-set to date to the same day
                if (newDateRange?.from && !newDateRange.to) {
                  newDateRange = {
                    from: newDateRange.from,
                    to: newDateRange.from, // Set end date to same as start date
                  };
                }
                // Don't allow selecting dates in the future
                if (newDateRange?.to && newDateRange.to > today) {
                  newDateRange.to = today;
                }
                setDateRange(newDateRange);
                // Clear active button when manually selecting dates
                setActiveButton("");
              }}
              numberOfMonths={1}
              toDate={today} // Restrict selection to today and earlier
              disabled={{ after: today }} // Double-ensure no future dates can be selected
            />
          </div>

          <div className="border-t-accent flex justify-end gap-2 border-t p-4 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                setOpen(false);
              }}
            >
              Done
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function getAdminPresets(today: Date): DateRangePreset[] {
  return [
    {
      id: "7days",
      label: "7 days",
      range: { from: addDays(today, -7), to: today },
    },
    {
      id: "1month",
      label: "1 month",
      range: { from: addMonths(today, -1), to: today },
    },
    {
      id: "3months",
      label: "3 months",
      range: { from: addMonths(today, -3), to: today },
    },
    {
      id: "alltime",
      label: "All time",
      range: undefined,
    },
  ];
}

// Helper function to determine which button should be active based on date range
function getButtonForDateRange(
  fromParam: string | null,
  toParam: string | null,
): string {
  if (!fromParam && !toParam) return "7days";
  if (!fromParam || !toParam) return "";

  const fromDate = new Date(fromParam);
  const toDate = new Date(toParam);
  const diffDays = Math.round(
    (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 7) return "7days";
  if (diffDays >= 28 && diffDays <= 31) return "1month";
  if (diffDays >= 89 && diffDays <= 92) return "3months";

  return "";
}
