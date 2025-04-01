import { Card, CardContent, CardTitle } from "~/components/ui/card";
import { CirclePlus } from "lucide-react";
import EditButton from "~/components/EditButton";

interface PromptsProps {
  editable?: boolean;
}

export default function Prompts({ editable = false }: PromptsProps) {
  return (
    <>
      <Card className="p-6">
        {/* Header med redigeringsikon */}
        <div className="flex justify-between items-center font-bold text-lg mb-2">
          <CardTitle>Get to know me even better!</CardTitle>
          {editable && <EditButton to="/edit/prompts" title="Edit prompts" />}
        </div>

        {/* Liste af spørgsmål (Eksempel) */}
        <div className="space-y-4 flex-col gap-4">
          {[
            "What role do you typically play in a group project and why?",
            "What do you do to relax?",
            "What's your hidden talent?",
            "Are you working on any personal passion projects right now?",
          ].map((question, index) => (
            <div key={index} className="flex flex-col gap-2 mb-6">
              <div className="bg-[var(--background)] text-black px-4 py-2 rounded-2xl text-sm mb-4 w-fit">
                <p>{question}</p>
              </div>

              <div className="bg-[var(--blue)] text-white px-4 py-2 rounded-2xl text-sm mb-4 w-fit ml-auto">
                <p>User Answer</p>
              </div>
            </div>
          ))}
        </div>

        {/* Knappen til at tilføje flere spørgsmål */}
        {editable && (
          <button className="flex gap-1 p-1 text-gray-400 hover:text-black cursor-pointer">
            <CirclePlus />
            <p>Answer more get to know me questions</p>
          </button>
        )}
      </Card>
    </>
  );
}
