import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Switch } from "../ui/switch";
import { Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { useFetcher } from "react-router";
import { HideProfileModal } from "./HideProfileModal";

export default function ToggleProfileVisibility({
  visible,
  candidateId,
}: {
  visible: boolean;
  candidateId: string;
}) {
  const [isPublic, setIsPublic] = useState(visible || false);
  const [showHideModal, setShowHideModal] = useState(false);
  const fetcher = useFetcher();

  // Handle server response
  useEffect(() => {
    if (fetcher.data?.success) {
      setIsPublic(fetcher.data.visible);

      // Show modal if server says we should
      if (fetcher.data.showModal) {
        setShowHideModal(true);
      }
    }
  }, [fetcher.data]);

  const handleVisibilityChange = (checked: boolean) => {
    // Always submit the change immediately
    submitVisibilityChange(checked);
  };

  const submitVisibilityChange = (
    checked: boolean,
    reason?: string,
    skipModal = false,
  ) => {
    const formData = new FormData();
    formData.set("visible", checked.toString());

    if (reason) {
      formData.set("reason", reason);
    }

    if (skipModal) {
      formData.set("skipModal", "true");
    }

    fetcher.submit(formData, {
      method: "post",
      action: `/endpoints/candidate/profileHideManager/${candidateId}`,
    });
  };

  const handleHideReasonSubmit = (reason: string) => {
    setShowHideModal(false);
    // Submit with the reason
    submitVisibilityChange(false, reason);
  };

  const handleModalClose = () => {
    setShowHideModal(false);
    // User closed modal without selecting - profile is already hidden, just skip future modals
    submitVisibilityChange(false, undefined, true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-center">
            <h2>{!isPublic ? "Hidden profile" : "Visible profile"}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center justify-center gap-2">
            <EyeOff
              size={18}
              className={isPublic ? "opacity-40" : "opacity-100"}
            />
            <Switch
              className="cursor-pointer"
              checked={isPublic}
              onCheckedChange={handleVisibilityChange}
              disabled={fetcher.state === "submitting"}
            />
            <Eye
              size={18}
              className={isPublic ? "opacity-100" : "opacity-40"}
            />
          </div>

          {isPublic ? (
            <>
              <p className="mb-2">
                Recruiters and other candidates can now access your profile.
              </p>
              <p className="mb-2">
                Make sure to
                <span className="font-bold"> hide your profile </span>
                when you are done looking for an internship or a job.
              </p>
            </>
          ) : (
            <p className="mb-2">
              Make sure you have edited all your details to your pleasing before
              publishing your profile.
            </p>
          )}

          <p>
            To have your profile appear on the Candidates overview, your status
            for internship, part time or full time has to be checked in the{" "}
            <Link to="#" className="text-blue">
              settings
            </Link>
            .
          </p>
        </CardContent>
      </Card>

      <HideProfileModal
        isOpen={showHideModal}
        onClose={handleModalClose}
        onSubmit={handleHideReasonSubmit}
      />
    </>
  );
}
