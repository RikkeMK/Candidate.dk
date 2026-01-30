import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";
import { SkillSelector } from "./SkillSelector";
import { SkillBadge } from "~/components/recruiter/SkillBadge";
import { type MatchAgent } from "./MatchAgentModal";

// typescript usage
interface CreateMatchAgentProps {
  onCancel: () => void;
  onSubmit: (matchAgent: Omit<MatchAgent, "_id">) => void;
}


export function CreateMatchAgent({
  onCancel,
  onSubmit,
}: CreateMatchAgentProps) { // typescript usage
  const [title, setTitle] = useState("");
  const [skills, setSkills] = useState<Array<{ _id: string; title: string }>>( // typescript usage
    [],
  );
  const [sendEmail, setSendEmail] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; skills?: string }>({}); // typescript usage

  const MAX_SKILLS = 5;

  const handleAddSkill = (skill: { _id: string; title: string }) => { // typescript usage
    if (
      skills.length < MAX_SKILLS &&
      !skills.some((s) => s._id === skill._id)
    ) {
      setSkills([...skills, skill]);
      setErrors({ ...errors, skills: undefined });
    }
  };

  const handleRemoveSkill = (skillId: string) => { // typescript usage
    setSkills(skills.filter((skill) => skill._id !== skillId));
  };

  const validateForm = (): boolean => {
    const newErrors: { title?: string; skills?: string } = {};

    if (!title.trim() || title.length < 2) {
      newErrors.title = "Title must be at least 2 characters long";
    }

    if (title.length > 30) {
      newErrors.title = "Title must be at most 30 characters long";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => { // typescript usage
    e.preventDefault();

    if (validateForm()) {
      onSubmit({
        title,
        skills,
        sendEmail,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <div className="text-sm font-medium">Title</div>
        <Input
          id="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors({ ...errors, title: undefined });
          }}
          placeholder="Title"
          className={errors.title ? "border-red-500" : ""}
        />
        {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium">Skills (Max {MAX_SKILLS})</div>
        <SkillSelector
          onSelectSkill={handleAddSkill}
          disabled={skills.length >= MAX_SKILLS}
          placeholder="Search"
        />

        {skills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {skills.map((skill) => (
              <SkillBadge
                key={skill._id}
                title={skill.title}
                active={false}
                onRemove={() => handleRemoveSkill(skill._id)}
              />
            ))}
          </div>
        )}

        {errors.skills && (
          <p className="text-xs text-red-500">{errors.skills}</p>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="sendEmail"
          checked={sendEmail}
          onCheckedChange={setSendEmail}
        />
        <label htmlFor="sendEmail" className="cursor-pointer text-sm">
          Sign up for email notifications when a candidate match is found
        </label>
      </div>

      <div className="flex justify-between gap-3">
        <Button type="submit" className="flex-1">
          Create
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
