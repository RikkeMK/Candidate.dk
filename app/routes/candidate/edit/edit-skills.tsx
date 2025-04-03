import { useNavigate, Form } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Input } from "~/components/ui/input";
import Skill from "~/db/models/Skill";
import type { Route } from "./+types/edit-skills";
import { objectIdToString } from "~/lib/objectId";

export async function loader() {
  const skills = await Skill.find().lean();
  return skills;
}

export default function EditSkillsModal({ loaderData }: Route.ComponentProps) {
  const skills = loaderData;
  const navigate = useNavigate();
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(-1);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Edit skills, tools & programs and personal competences.
          </DialogTitle>
        </DialogHeader>

        <Form method="post">
          {/* --- Skills --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">
              Skills <span className="text-xs text-gray-500">(Max 5)</span>
            </h3>
            <Input
              name="skills"
              placeholder="Search"
              className="mb-2 w-full rounded border p-2"
            />
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={objectIdToString(skill._id)} variant="secondary">
                  {skill.title}
                </Badge>
              ))}
            </div>
          </section>

          {/* --- Tools & Programs --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">Tools & programs</h3>
            <Input
              name="tools"
              placeholder="Search"
              className="mb-2 w-full rounded border p-2"
            />
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">MongoDB</Badge>
              <Badge variant="secondary">Shopify</Badge>
              <Badge variant="secondary">Git & GitHub</Badge>
              <Badge variant="secondary">React</Badge>
              <Badge variant="secondary">VS Code</Badge>
            </div>
          </section>

          {/* --- Personal Competences --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">Personal competences</h3>
            <Input
              name="competences"
              placeholder="Search"
              className="mb-2 w-full rounded border p-2"
            />
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Communication</Badge>
              <Badge variant="secondary">Teamwork</Badge>
              <Badge variant="secondary">Leadership</Badge>
              <Badge variant="secondary">Creativity</Badge>
              <Badge variant="secondary">Problem-solving</Badge>
            </div>
          </section>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" type="button">
                Close
              </Button>
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {}
