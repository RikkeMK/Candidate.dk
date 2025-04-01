import { Button } from "../ui/button";
import { useToast } from "./ToastContext";

export default function ToastTester() {
  const toaster = useToast();

  const testToast = () => {
    if (toaster) {
      toaster.send("This is a standard message");
    }
  };

  const testToastBad = () => {
    if (toaster) {
      toaster.send("Warning! This is an error message", "negative");
    }
  };

  const testToastGood = () => {
    if (toaster) {
      toaster.send("Success! This is a positive message :)", "positive");
    }
  };
  return (
    <div className="my-4 flex flex-row gap-4">
      <Button onClick={testToast}>TEST</Button>
      <Button onClick={testToastGood}>TEST GOOD</Button>
      <Button onClick={testToastBad}>TEST BAD</Button>
    </div>
  );
}
