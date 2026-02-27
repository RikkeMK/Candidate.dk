import { Check, ChevronsUpDown, X } from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { cn } from "~/lib/utils";
import { useState } from "react";

// Define type for the badge variant
type BadgeType =
  | "outline"
  | "default"
  | "secondary"
  | "destructive"
  | "success";

// Define props for the component
type SelectComboBoxProps = {
  items: Array<{ id: string; title: string }>; // Array of items to select from (can be skills, tags, etc.)
  maxItems?: number; // Maximum number of items that can be selected
  placeholder?: string; // Placeholder text for the combobox
  name: string; // Name of the hidden input field (used for form submission)
  label?: string; // Label for the combobox
  emptyText?: string; // Text to display when no items are found
  defaultSelected?: string[]; // Default selected items (can be used to load existing selections when editing documents)
  onChange?: (selectedIds: string[]) => void; // Callback function to handle changes in selected items
  badgeVariant?: BadgeType; // Variant for the badge (default, outline, secondary, destructive, success)
};

export default function SelectComboBox({
  items,
  maxItems = 5,
  placeholder = "Select items...",
  name,
  label = "Items",
  emptyText = "No items found",
  defaultSelected = [],
  badgeVariant = "default",
  onChange,
}: SelectComboBoxProps) {
  const [open, setOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>(defaultSelected);

  // Handle selection change to update the selected items
  const handleSelectionChange = (newSelection: string[]) => {
    setSelectedItems(newSelection);
    if (onChange) {
      onChange(newSelection);
    }
  };

  // Handle item selection or deselection
  const handleSelectItem = (itemId: string) => {
    const newSelection = selectedItems.includes(itemId) // Check if the item is already selected
      ? selectedItems.filter((id) => id !== itemId) // Remove it if selected
      : selectedItems.length >= maxItems // Check if the max items limit is reached
        ? selectedItems // Do nothing if limit reached
        : [...selectedItems, itemId]; // Add it if not selected and limit not reached

    handleSelectionChange(newSelection);
  };

  // Handle item removal when the X icon is clicked
  const removeItem = (itemId: string) => {
    const newSelection = selectedItems.filter((id) => id !== itemId);
    handleSelectionChange(newSelection);
  };

  return (
    <>
      {/* Render label if provided */}
      {label && (
        <label htmlFor={name} className="block">
          {label} {maxItems > 0 && `(select up to ${maxItems})`}
        </label>
      )}

      {/* ComboBox */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild className="w-full">
          <Button
            type="button"
            role="combobox"
            aria-expanded={open}
            className="text-foreground flex w-full justify-between rounded-md border-1 border-[#6b7280] bg-white px-2 py-2 text-sm font-normal hover:bg-white"
            disabled={selectedItems.length >= maxItems}
          >
            {/* Message to display when limit is reached, or placeholder */}
            {selectedItems.length >= maxItems
              ? `Maximum ${maxItems} ${label ? label.toLowerCase() : "items"} selected`
              : placeholder}

            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] max-w-[var(--radix-popover-content-available-width)]">
          <CommandDialog open={open} onOpenChange={setOpen}>
            <Command>
              {/* Search bar */}
              <CommandInput
                placeholder={`Search ${label ? label.toLowerCase() : "items"}...`}
              />
              {/* List of items */}
              <CommandList>
                <CommandEmpty>{emptyText}</CommandEmpty>
                <CommandGroup>
                  {items.map((item) => (
                    <CommandItem
                      className="ml-0"
                      key={item.id}
                      value={item.title}
                      onSelect={() => handleSelectItem(item.id)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedItems.includes(item.id)
                            ? "opacity-100"
                            : "opacity-0",
                        )}
                      />
                      {item.title}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </CommandDialog>
        </PopoverContent>
      </Popover>

      {/* Badges to show under combobox */}
      <div className="my-2 flex flex-wrap gap-2">
        {selectedItems.map((itemId) => (
          <Badge key={itemId} variant={badgeVariant}>
            {items.find((item) => item.id === itemId)?.title}
            <X
              className="ml-1 h-3 w-3 cursor-pointer"
              onClick={() => removeItem(itemId)}
            />
            <input type="hidden" name={name} value={itemId} />
          </Badge>
        ))}
      </div>
    </>
  );
}
