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
  const profileManagerFetcher = useFetcher();

  // Update local state when visibility changes from the server response
  useEffect(() => {
    if (profileManagerFetcher.data?.success) {
      setIsPublic(profileManagerFetcher.data?.visible);
    }
  }, [profileManagerFetcher.data]);

  // Handle initial check when trying to hide profile
  const handleVisibilityChange = (checked: boolean) => {
    if (isPublic && !checked) {
      // User is trying to hide profile - check if we should show modal
      profileManagerFetcher.load(
        `/endpoints/candidate/profileHideManager/${candidateId}`,
      );
    } else {
      // User is making profile visible
      submitVisibilityChange(checked);
    }
  };

  // Check if we should show modal after loading data
  useEffect(() => {
    if (profileManagerFetcher.state === "idle" && profileManagerFetcher.data) {
      if (profileManagerFetcher.data.shouldShow) {
        // Show the hide reason modal
        setShowHideModal(true);
      } else {
        // Don't show modal, just update visibility
        submitVisibilityChange(false);
      }
    }
  }, [profileManagerFetcher.data]);

  // Submit visibility change without reason
  const submitVisibilityChange = (checked: boolean) => {
    profileManagerFetcher.submit(
      { visible: checked.toString() },
      {
        method: "post",
        action: `/endpoints/candidate/profileHideManager/${candidateId}`,
      },
    );
  };

  // Submit visibility change with reason
  const handleHideReasonSubmit = (reason: string) => {
    profileManagerFetcher.submit(
      {
        visible: "false",
        reason,
      },
      {
        method: "post",
        action: `/endpoints/candidate/profileHideManager/${candidateId}`,
      },
    );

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
        onClose={() => {
          setShowHideModal(false);
          // If they close the modal without choosing, still hide the profile
          submitVisibilityChange(false);
        }}
        onSubmit={handleHideReasonSubmit}
      />
    </>
  );
}
