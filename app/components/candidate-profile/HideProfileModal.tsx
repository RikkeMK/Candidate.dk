import { useState } from "react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import Paragraph from "../Paragraph";

const HIDE_REASONS = [
  "to update my information",
  "found internship/job through candidate",
  "found internship/job elsewhere",
  "other",
];

export function HideProfileModal({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [selectedReason, setSelectedReason] = useState<string>(HIDE_REASONS[0]);

  const handleSubmit = () => {
    onSubmit(selectedReason);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Why are you hiding your profile?</DialogTitle>
          <DialogDescription>
            This helps us improve our platform. Your feedback is valuable.
          </DialogDescription>
        </DialogHeader>

        <RadioGroup
          value={selectedReason}
          onValueChange={setSelectedReason}
          className="gap-4 py-4"
        >
          {HIDE_REASONS.map((reason) => (
            <div key={reason} className="flex items-center space-x-2">
              <RadioGroupItem value={reason} id={reason} />
              <Paragraph>
                {reason.charAt(0).toUpperCase() + reason.slice(1)}
              </Paragraph>
            </div>
          ))}
        </RadioGroup>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="mr-2">
            Skip
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
