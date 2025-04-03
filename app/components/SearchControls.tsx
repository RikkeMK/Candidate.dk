import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import { Switch } from "~/components/ui/switch";
import { Input } from "~/components/ui/input";
import { useState } from "react";

/*===============================================
=                =
===============================================*/

interface SearchControlsProps {
  onSearch?: (query: string) => void;
}

export default function SearchControls({ onSearch }: SearchControlsProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (onSearch) {
      onSearch(query);
    }
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div>
        <RadioGroup defaultValue="interns" layout="filter" className="h-10">
          <RadioGroupItem value="interns" variant="activefilter">
            Interns
          </RadioGroupItem>
          <RadioGroupItem value="part-time" variant="activefilter">
            Part Time
          </RadioGroupItem>
          <RadioGroupItem value="full-time" variant="activefilter">
            Full Time
          </RadioGroupItem>
        </RadioGroup>
      </div>
      <div className="mt-6 flex flex-col items-start gap-6 md:flex-row md:items-center">
        <div className="flex shrink-0 items-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm">Anonymous</p>
            <Switch />
          </div>
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm">Bookmarked</p>
            <Switch />
          </div>
        </div>
        <Input
          className="w-full"
          variant="search"
          placeholder="Search"
          value={searchQuery}
          onChange={handleSearch}
        />
      </div>
    </div>
  );
}
