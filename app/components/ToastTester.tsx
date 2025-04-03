import { toast } from "sonner"
import { Button } from "./ui/button";

export default function ToastTester() {
    const toastmsg = () => {
        toast("This is a test message");
      }
    
      const toastmsgGood = () => {
        toast.success("This is a test messaage");
      }
    
      const toastmsgBad = () => {
        toast.error("This is a test message", {
            duration: 60000 //error message only expires after 1 min
        });
      }

      const toastmsgAdvanced = () => {
        toast("Advanced message", {
            description: "This is the message description for more info",
            action: {
                label: "Custom Button",
                onClick: () => console.log("Put your custom code here")
            }
        })
      }

      return (
        <div className="flex flex-row gap-4 my-2">
        <Button onClick={toastmsg}>Test toast messages</Button>
        <Button onClick={toastmsgGood}>Test success messages</Button>

        <Button onClick={toastmsgBad}>Test error messages</Button>
        <Button onClick={toastmsgAdvanced}>Test advanced messages</Button>

        </div>
      )
}