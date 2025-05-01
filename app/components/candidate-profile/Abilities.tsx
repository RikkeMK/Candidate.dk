import { Badge } from "~/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import EditButton from "~/components/EditButton";
import { objectIdToString } from "~/lib/objectId";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import { Heading } from "lucide-react";
import Heading3 from "../Heading3";
import Heading2 from "../Heading2";

export default function Abilities({
  editable,
  candidateId,
  skills = [],
  programs = [],
  personalCompetences = [],
}: {
  editable?: boolean;
  candidateId?: string;
  skills: SkillType[];
  programs: ProgramType[];
  personalCompetences: PersonalCompetenceType[];
}) {
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardTitle className="flex justify-between">
          <Heading2 title="Abilities" className="font-bold" />
          {editable && <EditButton to="edit-skills" title="Edit skills" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Heading3 title="Skills" className="font-medium" />
        <ul className="flex flex-wrap gap-2">
          {skills.length > 0 ? (
            skills.map((skill) => (
              <Badge
                key={objectIdToString(skill._id)}
                variant="secondary"
                className="border-blue text-blue mt-1 border-2 bg-transparent font-medium"
              >
                {skill.title}
              </Badge>
            ))
          ) : (
            <p className="text-gray-500">No skills added yet.</p>
          )}
        </ul>
        <Heading3 title="Tools and programs" className="mt-3 font-medium" />
        <ul className="flex flex-wrap gap-2">
          {programs?.length > 0 ? (
            programs.map((program) => (
              <Badge
                key={objectIdToString(program._id)}
                variant="secondary"
                className="border-blue text-blue mt-1 border-2 bg-transparent font-medium"
              >
                {program.title}
              </Badge>
            ))
          ) : (
            <p className="text-gray-500">No tools or programs added yet.</p>
          )}
        </ul>
        <Heading3 title="Personal competences" className="mt-3 font-medium" />
        <ul className="flex flex-wrap gap-2">
          {personalCompetences?.length > 0 ? (
            personalCompetences.map((competence) => (
              <Badge
                key={objectIdToString(competence._id)}
                variant="secondary"
                className="border-blue text-blue mt-1 border-2 font-medium"
                bg-transparent
              >
                {competence.title}
              </Badge>
            ))
          ) : (
            <p className="text-gray-500">No personal competences added yet.</p>
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
