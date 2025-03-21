import { MoveRight } from "lucide-react";
import { Link } from "react-router";
import { Avatar, AvatarImage, AvatarFallback } from "~/components/ui/avatar";
import { Card, CardContent, CardTitle} from "~/components/ui/card";

export default function SimilarCandidates() {
  return (
    <Card className="w-1/5">
    <CardTitle className="ml-6">Similar candidates</CardTitle>
    <CardContent>
      <Link to={`#`}>
        <div className="flex justify-between">
          <div className="flex">
            <div className="mr-4 w-10 h-10">
              <Avatar>
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            </div>
            <div>
              <h2 className="text-sm font-bold">Placeholder Person</h2>
              <span className="text-xs opacity-80">Web development</span>
            </div>
            
          </div>
          <div className="flex items-center justify-center">
            <MoveRight className="text-primary dark:text-white font-bold text-2xl" />
          </div>
        </div>
      </Link>
      </CardContent>
    </Card>
  );
}
