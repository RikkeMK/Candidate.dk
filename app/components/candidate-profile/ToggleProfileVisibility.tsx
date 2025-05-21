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
  const visibilityFetcher = useFetcher();
  const reasonLogFetcher = useFetcher();

  // Update local state when visibility changes from the server response
  useEffect(() => {
    if (visibilityFetcher.data?.success) {
      setIsPublic(visibilityFetcher.data?.visible);
    }
  }, [visibilityFetcher.data]);

  const handleVisibilityChange = (checked: boolean) => {
    if (isPublic && !checked) {
      // If hiding profile, show modal
      setShowHideModal(true);
    } else {
      // If making profile visible, just submit
      submitVisibilityChange(checked);
    }
  };

  const submitVisibilityChange = (checked: boolean) => {
    visibilityFetcher.submit(
      { visible: checked },
      {
        method: "post",
        action: `/admin/toggle-visibility/${candidateId}`,
      },
    );
  };

  const handleHideReasonSubmit = (reason: string) => {
    // First update visibility
    submitVisibilityChange(false);

    // Then log the reason
    reasonLogFetcher.submit(
      { reason },
      {
        method: "post",
        action: `/candidate/log-hide-reason/${candidateId}`,
      },
    );

    // Close the modal
    setShowHideModal(false);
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
            />
            <Eye
              size={18}
              className={isPublic ? "opacity-100" : "opacity-40"}
            />
          </div>

          {isPublic ? (
            <>
              <p className="mb-2">
                Recruiters and other candidates can now access your
                profile.{" "}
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
        onClose={() => setShowHideModal(false)}
        onSubmit={handleHideReasonSubmit}
      />
    </>
  );
}
