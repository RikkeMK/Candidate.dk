import { useState, useEffect } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "~/lib/utils";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

// Sample skills for demonstration - in a real app, these would come from an API
const SAMPLE_SKILLS = [
  { _id: "1", title: "JavaScript" },
  { _id: "2", title: "React" },
  { _id: "3", title: "TypeScript" },
  { _id: "4", title: "Node.js" },
  { _id: "5", title: "CSS" },
  { _id: "6", title: "HTML" },
  { _id: "7", title: "MongoDB" },
  { _id: "8", title: "Express" },
  { _id: "9", title: "Next.js" },
  { _id: "10", title: "Redux" },
];

interface SkillSelectorProps {
  onSelectSkill: (skill: { _id: string; title: string }) => void;
  disabled?: boolean;
  placeholder?: string;
  selectedSkills?: Array<{ _id: string; title: string }>;
}

export function SkillSelector({
  onSelectSkill,
  disabled = false,
  placeholder = "Select skill",
  selectedSkills = [],
}: SkillSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [skills, setSkills] = useState(SAMPLE_SKILLS);
  const [selectedCount, setSelectedCount] = useState(0);
  const [maxSkills] = useState(5);

  useEffect(() => {
    setSelectedCount(selectedSkills.length);
  }, [selectedSkills]);

  // In a real app, this would fetch skills from an API based on the search term
  useEffect(() => {
    if (searchValue) {
      const filteredSkills = SAMPLE_SKILLS.filter((skill) =>
        skill.title.toLowerCase().includes(searchValue.toLowerCase()),
      );
      setSkills(filteredSkills);
    } else {
      setSkills(SAMPLE_SKILLS);
    }
  }, [searchValue]);

  const handleSelectSkill = (skill: { _id: string; title: string }) => {
    onSelectSkill(skill);
    setOpen(false);
    setSearchValue("");
  };

  // Close the dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target;
      if (
        open &&
        target instanceof Element &&
        !target.closest("[data-skill-selector]")
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative" data-skill-selector>
      <div className="relative">
        <Input
          placeholder={placeholder}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onFocus={() => setOpen(true)}
          disabled={disabled}
          className="pr-12"
        />
        <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
          <span className="text-xs text-gray-500">
            {selectedCount}/{maxSkills}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 opacity-50 transition ${open ? "rotate-180" : ""}`}
            onClick={() => setOpen(!open)}
          />
        </div>
      </div>

      {open && (
        <div className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <div className="max-h-60 overflow-auto p-1">
            {skills.length === 0 ? (
              <div className="py-6 text-center text-sm text-gray-500">
                No skills found.
              </div>
            ) : (
              <div className="space-y-1">
                {skills.map((skill) => {
                  const isSelected = selectedSkills.some(
                    (s) => s._id === skill._id,
                  );
                  return (
                    <div
                      key={skill._id}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-sm",
                        isSelected
                          ? "cursor-not-allowed opacity-50"
                          : "hover:bg-gray-100 dark:hover:bg-gray-700",
                      )}
                      onClick={() => {
                        if (!isSelected) {
                          handleSelectSkill(skill);
                        }
                      }}
                    >
                      <span>{skill.title}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-green-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
