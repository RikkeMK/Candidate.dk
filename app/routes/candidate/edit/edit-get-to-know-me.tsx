import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/edit-get-to-know-me";
import { data, Form, redirect, useNavigate } from "react-router";
import Candidate from "~/db/models/Candidate";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import Prompt from "~/db/models/Prompt";
import { objectIdToString } from "~/lib/objectId";
import mongoose from "mongoose";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  const candidate = await Candidate.findOne({ userId: user._id }).lean();
  const prompts = await Prompt.find().lean();

  if (!candidate) {
    return redirect("/my-profile");
  }
  return { candidate, prompts };
}

export default function EditGetToKnowMeDialog({
  loaderData,
}: Route.ComponentProps) {
  const navigate = useNavigate();
  const { prompts, candidate } = loaderData;
  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Answer get to know me questions</DialogTitle>
        </DialogHeader>

        <Form method="post" preventScrollReset>
          <section className="mb-6">
            <p className="mb-2 text-sm leading-5 text-gray-500">
              Here you can add your answer to the following "get to know me"
              questions. Only the ones you add an answer to will be shown on
              your profile. If you wish to remove an answer from a "get to know
              me" question, simply leave the input empty. Please only fill out
              the ones you feel are <strong>relevant</strong> to you or your
              search.
            </p>
            <ul className="space-y-4">
              {prompts.map((prompt) => (
                <li key={objectIdToString(prompt._id)} className="mb-4">
                  <label
                    htmlFor={`prompt-${prompt._id}`}
                    className="mb-1 block font-medium"
                  >
                    {prompt.title}
                  </label>
                  <Input
                    id={objectIdToString(prompt._id)}
                    name={objectIdToString(prompt._id)}
                    defaultValue={
                      candidate.prompts.find(
                        (answer) =>
                          objectIdToString(answer.question) ===
                          objectIdToString(prompt._id),
                      )?.answer
                    }
                    type="text"
                    placeholder="Your answer"
                    className="mt-1"
                  />
                </li>
              ))}
            </ul>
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

export async function action({ request }: Route.ActionArgs) {
  const user = await getUserFromSession(request);

  if (!user) {
    return redirect("/signin");
  }

  try {
    const formData = await request.formData();

    const candidate = await Candidate.findOne({ userId: user._id });
    if (!candidate) {
      return redirect("/my-profile");
    }

    candidate.prompts = [...formData.entries()]
      .filter(([question, answer]) => Boolean(answer))
      .map(([question, answer]) => ({
        question,
        answer,
      }));
    await candidate.save();
    return redirect("/my-profile");
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return data({ errors: error.errors }, { status: 400 });
    }
  }
}
