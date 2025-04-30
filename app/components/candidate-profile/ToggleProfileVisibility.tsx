import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Switch } from "../ui/switch";
import { Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { useFetcher } from "react-router";

export default function ToggleProfileVisibility({
  visible,
  candidateId,
}: {
  visible: boolean;
  candidateId: string;
}) {
  const [isPublic, setIsPublic] = useState(visible || false);
  const visibilityFetcher = useFetcher();

  // Update local state when visibility changes from the server response
  useEffect(() => {
    if (visibilityFetcher.data?.success) {
      setIsPublic(visibilityFetcher.data?.visible);
    }
  }, [visibilityFetcher.data]);

  return (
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
            onCheckedChange={(checked) => {
              visibilityFetcher.submit(
                { visible: checked },
                {
                  method: "post",
                  action: `/admin/toggle-visibility/${candidateId}`,
                },
              );
            }}
          />
          <Eye size={18} className={isPublic ? "opacity-100" : "opacity-40"} />
        </div>

        {isPublic ? (
          <>
            <p className="mb-2">
              Recruiters and other candidates can now access your profile.{" "}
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
  );
}
