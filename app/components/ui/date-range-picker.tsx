import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { CalendarIcon } from "lucide-react";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";

export type DateRangePreset = {
  id: string;
  label: string;
  range: DateRange | undefined;
};

type DateRangePickerProps = {
  value: DateRange | undefined;
  presets?: DateRangePreset[];
  activePresetId?: string;
  onChange: (range: DateRange | undefined) => void;
  onPresetSelect?: (presetId: string) => void;
  maxDate?: Date;
  numberOfMonths?: number;
  placeholder?: string;
  className?: string;
};

// Reusable range picker primitive with presets and popover calendar.
export function DateRangePicker({
  value,
  presets = [],
  activePresetId = "",
  onChange,
  onPresetSelect,
  maxDate,
  numberOfMonths = 2,
  placeholder = "Pick a date range",
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);

  const formatRangeLabel = (date: Date) =>
    date.toLocaleDateString("da-DK", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

  const normalizedRangeLabel = value?.from
    ? value.to
      ? `${formatRangeLabel(value.from)} - ${formatRangeLabel(value.to)}`
      : formatRangeLabel(value.from)
    : placeholder;

  const handleCalendarChange = (nextRange: DateRange | undefined) => {
    if (!nextRange?.from) {
      onChange(undefined);
      onPresetSelect?.("");
      return;
    }

    if (!nextRange.to) {
      onChange(nextRange);
      onPresetSelect?.("");
      return;
    }

    const cappedTo = maxDate && nextRange.to > maxDate ? maxDate : nextRange.to;

    onChange({
      from: nextRange.from,
      to: cappedTo,
    });
    onPresetSelect?.("");
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            id="date-range"
            variant="outline"
            className={cn(
              "font-base flex w-auto min-w-65 flex-row justify-start gap-2 rounded-md bg-transparent text-left text-sm",
              !value && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="w-4" />
            <span>{normalizedRangeLabel}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          {presets.length > 0 && (
            <div className="border-b-accent flex w-full items-center gap-2 border-b p-4">
              {presets.map((preset) => (
                <Button
                  key={preset.id}
                  type="button"
                  size="xs"
                  variant={activePresetId === preset.id ? "default" : "outline"}
                  onClick={() => {
                    onChange(preset.range);
                    onPresetSelect?.(preset.id);
                    setOpen(false);
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          )}

          <div className="flex w-full justify-center">
            <Calendar
              autoFocus
              weekStartsOn={1}
              mode="range"
              selected={value}
              onSelect={handleCalendarChange}
              numberOfMonths={numberOfMonths}
              endMonth={maxDate}
              disabled={maxDate ? { after: maxDate } : undefined}
            />
          </div>

          <div className="border-t-accent flex justify-end gap-2 border-t p-4 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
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
