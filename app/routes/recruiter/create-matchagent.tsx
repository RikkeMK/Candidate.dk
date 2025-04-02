import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import Skill from "~/db/models/Skill";
import type { Route } from "./+types/create-matchagent";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Check, ChevronsUpDown, X } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import { cn } from "~/lib/utils";
import React from "react";
import { Badge } from "~/components/ui/badge";

export async function loader() {
  // Get the skills from the database
  const skills = await Skill.find();

  return {
    skills: skills.map((skill) => ({
      title: skill.title,
      id: skill._id.toString(),
    })),
  };
}

export default function CreateMatchAgent({ loaderData }: Route.ComponentProps) {
  const { skills } = loaderData;
  const [open, setOpen] = React.useState(false);
  const [selectedSkills, setSelectedSkills] = React.useState<string[]>([]);

  const handleSelectSkill = (skillId: string) => {
    setSelectedSkills((currentSkills) => {
      // If already selected, remove it
      if (currentSkills.includes(skillId)) {
        return currentSkills.filter((id) => id !== skillId);
      }

      // If we have 5 skills already, don't add more
      if (currentSkills.length >= 5) {
        return currentSkills;
      }

      // Add the new skill
      return [...currentSkills, skillId];
    });
    // Don't close the popover after selection
  };

  const removeSkill = (skillId: string) => {
    setSelectedSkills((currentSkills) =>
      currentSkills.filter((id) => id !== skillId),
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Create Match Agent</CardTitle>
            <CardDescription>Create a new Match Agent</CardDescription>
          </CardHeader>
          <Form method="post" className="mx-auto w-11/12">
            {/* <CardContent>
              
            </CardContent> */}
            <label htmlFor="title">
              Match Agent Title
              <Input
                type="text"
                name="title"
                required
                placeholder="Match Agent Title"
                className="w-full"
              />
            </label>
            <label htmlFor="skills" className="block">
              Skills (select up to 5)
            </label>

            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild className="w-full">
                <Button
                  type="button"
                  role="combobox"
                  aria-expanded={open}
                  className="text-foreground flex w-full justify-between rounded-md border-1 border-[#6b7280] bg-white px-2 py-2 text-sm font-normal hover:bg-white"
                  disabled={selectedSkills.length >= 5}
                >
                  {selectedSkills.length >= 5
                    ? "Maximum 5 skills selected"
                    : "Select skills..."}
                  <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] max-w-[var(--radix-popover-content-available-width)]">
                <Command>
                  <CommandInput placeholder="Search skills..." />
                  <CommandList>
                    <CommandEmpty>No skills found.</CommandEmpty>
                    <CommandGroup>
                      {skills.map((skill) => (
                        <CommandItem
                          className="ml-0"
                          key={skill.id}
                          value={skill.title}
                          onSelect={() => {
                            handleSelectSkill(skill.id);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedSkills.includes(skill.id)
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                          {skill.title}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            <div className="my-2 flex flex-wrap gap-2">
              {selectedSkills.map((skillId) => (
                <Badge key={skillId} variant="outline">
                  {skills.find((s) => s.id === skillId)?.title}
                  <X
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => removeSkill(skillId)}
                  />
                  <input type="hidden" name="skills" value={skillId} />
                </Badge>
              ))}
            </div>

            <CardFooter className="mt-4">
              <Button type="submit">Create</Button>
            </CardFooter>
          </Form>
        </Card>
      </div>
    </>
  );
}

export async function action() {}
