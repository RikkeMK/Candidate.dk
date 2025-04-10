import { Badge } from "~/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import EditButton from "~/components/EditButton";
import { objectIdToString } from "~/lib/objectId";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";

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
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between">
          <h2>Abilities</h2>
          {editable && <EditButton to="edit-skills" title="Edit skills" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <h3>Skills</h3>
        <ul className="m-2 flex flex-wrap gap-2">
          {skills.length > 0 ? (
            skills.map((skill) => (
              <Badge key={objectIdToString(skill._id)} variant="secondary">
                {skill.title}
              </Badge>
            ))
          ) : (
            <p className="text-gray-500">No skills added yet.</p>
          )}
        </ul>
        <h3 className="mt-2">Tools & programs</h3>
        <ul className="m-2 flex flex-wrap gap-2">
          {programs?.length > 0 ? (
            programs.map((program) => (
              <Badge key={objectIdToString(program._id)} variant="secondary">
                {program.title}
              </Badge>
            ))
          ) : (
            <p className="text-gray-500">No tools or programs added yet.</p>
          )}
        </ul>
        <h3 className="mt-2">Personal competences</h3>
        <ul className="m-2 flex flex-wrap gap-2">
          {personalCompetences?.length > 0 ? (
            personalCompetences.map((competence) => (
              <Badge key={objectIdToString(competence._id)} variant="secondary">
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
