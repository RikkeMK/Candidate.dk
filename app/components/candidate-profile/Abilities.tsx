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
  // Check if any data exists to determine if card should be shown
  const hasAnyData =
    skills.length > 0 || programs.length > 0 || personalCompetences.length > 0;

  if (!hasAnyData) {
    return null;
  }

  return (
    <Card className="gap-2">
      <CardHeader>
        <CardTitle className="flex justify-between">
          <Heading2 className="font-bold">Abilities</Heading2>
          {editable && <EditButton to="edit-skills" title="Edit skills" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {skills.length > 0 && (
          <>
            <Heading3 className="font-medium">Skills</Heading3>
            <ul className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge
                  key={objectIdToString(skill._id)}
                  variant="secondary"
                  className="border-blue text-blue mt-1 border-2 bg-transparent font-medium"
                >
                  {skill.title}
                </Badge>
              ))}
            </ul>
          </>
        )}

        {programs.length > 0 && (
          <>
            <Heading3
              className={skills.length > 0 ? "mt-3 font-medium" : "font-medium"}
            >
              Tools and programs
            </Heading3>
            <ul className="flex flex-wrap gap-2">
              {programs.map((program) => (
                <Badge
                  key={objectIdToString(program._id)}
                  variant="secondary"
                  className="border-blue text-blue mt-1 border-2 bg-transparent font-medium"
                >
                  {program.title}
                </Badge>
              ))}
            </ul>
          </>
        )}

        {personalCompetences.length > 0 && (
          <>
            <Heading3
              className={
                skills.length > 0 || programs.length > 0
                  ? "mt-3 font-medium"
                  : "font-medium"
              }
            >
              Personal competences
            </Heading3>
            <ul className="flex flex-wrap gap-2">
              {personalCompetences.map((competence) => (
                <Badge
                  key={objectIdToString(competence._id)}
                  variant="secondary"
                  className="border-blue text-blue mt-1 border-2 bg-transparent font-medium"
                >
                  {competence.title}
                </Badge>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
