import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

interface TestComponentProps {
  editable?: boolean;
  // Add any other props you need
}

export default function TestComponent({
  editable = false,
}: TestComponentProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Test Component</CardTitle>
      </CardHeader>
      <CardContent>
        <p>
          This is a test component that appears above the internship period.
        </p>
        {editable && <p>This text is only visible in editable mode.</p>}
      </CardContent>
    </Card>
  );
}
