import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import { Switch } from "~/components/ui/switch";
import { Input } from "~/components/ui/input";

/*===============================================
=         This search controls is hardcoded for now, but needs to be 
updated with skills and programs from the database.            =
===============================================*/

export default function SearchControls() {
  return (
    <div className="flex flex-col gap-4 w-full ">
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
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mt-6">
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm">Anonymous</p>
            <Switch />
          </div>
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm">Bookmarked</p>
            <Switch />
          </div>
        </div>
        <Input className="w-full" variant="search" placeholder="Search" />
      </div>
    </div>
  );
}
