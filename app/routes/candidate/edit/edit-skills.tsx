import { useNavigate, Form, redirect } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import Skill from "~/db/models/Skill";
import type { Route } from "./+types/edit-skills";
import SelectComboBox from "~/components/SelectComboBox";
import Program from "~/db/models/Program";
import PersonalCompetences from "~/db/models/PersonalCompetences";
import { requireCandidate } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";

export async function loader({ request }: Route.LoaderArgs) {
  const skills = await Skill.find().lean();
  const programs = await Program.find().lean();
  const competences = await PersonalCompetences.find().lean();
  const user = await requireCandidate(request);

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  if (!candidate) {
    return redirect("/my-profile");
  }

  const candidateSkills = candidate.skills || [];
  const candidatePrograms = candidate.programs || [];
  const candidateCompetences = candidate.personalCompetences || [];
  const candidateSkillIds = candidateSkills.map((id) => id.toString());
  const candidateProgramIds = candidatePrograms.map((id) => id.toString());
  const candidateCompetenceIds = candidateCompetences.map((id) =>
    id.toString(),
  );

  return {
    skills: skills.map((skill) => ({
      title: skill.title,
      id: skill._id.toString(),
    })),

    programs: programs.map((program) => ({
      title: program.title,
      id: program._id.toString(),
    })),

    competences: competences.map((competence) => ({
      title: competence.title,
      id: competence._id.toString(),
    })),
    candidate: {
      skills: candidateSkillIds,
      programs: candidateProgramIds,
      competences: candidateCompetenceIds,
    },
  };
}

export default function EditSkillsModal({ loaderData }: Route.ComponentProps) {
  const { skills, programs, competences, candidate } = loaderData;
  const navigate = useNavigate();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit abilities</DialogTitle>
        </DialogHeader>

        <Form method="post" className="flex flex-col gap-6">
          {/* --- Skills --- */}
          <section className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold">
              Skills <span className="text-xs text-gray-500">(Max 5)</span>
            </h3>
            <SelectComboBox
              items={skills}
              placeholder="Select skills..."
              name="skills"
              label="Skills"
              emptyText="No skills found"
              defaultSelected={candidate.skills}
            />
          </section>

          {/* --- Tools & Programs --- */}
          <section className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold">Tools & programs</h3>
            <SelectComboBox
              items={programs}
              placeholder="Select programs..."
              name="programs"
              label="Programs"
              emptyText="No programs found"
              defaultSelected={candidate.programs}
            />
          </section>

          {/* --- Personal Competences --- */}
          <section className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold">Personal competences</h3>
            <SelectComboBox
              items={competences}
              placeholder="Select competences..."
              name="competences"
              label="Competences"
              emptyText="No competences found"
              defaultSelected={candidate.competences}
            />
          </section>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  // Get the authenticated user from the session
  const user = await requireCandidate(request);

  const formData = await request.formData();

  // Extract selected data from the form
  const skills = formData.getAll("skills");
  const programs = formData.getAll("programs");
  const competences = formData.getAll("competences");

  try {
    // Find the candidate associated with the user
    const candidate = await Candidate.findOne({ userId: user._id });

    if (!candidate) {
      return new Response("Candidate not found", { status: 404 });
    }

    // Update the candidate's skills, programs, and competences
    await Candidate.findByIdAndUpdate(
      candidate._id,
      {
        $set: {
          skills,
          programs,
          personalCompetences: competences,
        },
      },
      { runValidators: true },
    );

    // Redirect back to the profile page after successful update
    return redirect("/my-profile");
  } catch (error) {
    console.error("Error updating candidate data:", error);

    return new Response("Internal Server Error", { status: 500 });
  }
}
