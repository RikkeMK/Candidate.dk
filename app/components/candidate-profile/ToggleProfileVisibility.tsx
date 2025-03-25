import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Switch } from "../ui/switch";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function ToggleProfileVisibility() {
  const [isPublic, setIsPublic] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-center">
          <h2>{!isPublic ? "Hidden profile" : "Visible profile"}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center gap-2 mb-4">
          <EyeOff
            size={18}
            className={isPublic ? "opacity-40" : "opacity-100"}
          />
          <Switch checked={isPublic} onCheckedChange={setIsPublic} />
          <Eye size={18} className={isPublic ? "opacity-100" : "opacity-40"} />
        </div>
        <p className="mb-2">
          {isPublic ? (
            <>
              <span>
                Recruiters and other candidates can now access your
                profile.{" "}
              </span>
              Make sure to
              <span className="font-bold"> hide your profile </span>
              when you are done looking for an internship or a job.
            </>
          ) : (
            <>
              Make sure you have edited all your details to your pleasing before
              publishing your profile.
            </>
          )}
        </p>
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
