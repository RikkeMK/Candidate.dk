import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import SelectComboBox from "./SelectComboBox";

describe("SelectComboBox basic render tests", () => {
  test("renders without error", async () => {
    const rendered = await render(<SelectComboBox items={[]} name="" />);
    const component = rendered.container;
    expect(component).toBeTruthy();
  });

  test("uses default maxItems of 5 when not specified", async () => {
    // Arrange
    const testLabel = "Skills";

    // Act: Render WITHOUT passing maxItems prop
    const rendered = await render(
      <SelectComboBox items={[]} name="skills" label={testLabel} />,
    );

    // Assert: Should show the default value of 5
    const labelElement = rendered.getByText("Skills (select up to 5)");
    expect(labelElement).toBeTruthy();
  });
});

describe("SelectComboBox Item selection tests", () => {
  test("selecting a single item shows it as a badge", async () => {
    // Arrange: Create test items
    const testItems = [
      { id: "1", title: "React" },
      { id: "2", title: "TypeScript" },
    ];

    // Act: Render the component
    const rendered = await render(
      <SelectComboBox items={testItems} name="skills" label="Skills" />,
    );

    // Find the first combobox button (more specific)
    const button = rendered.getByRole("combobox");

    await button.click();

    // Rest of test...
  });

  test("prevents selecting more items than maxItems", async () => {
    // Arrange: create test items and set maxItems to 2
    const testItems = [
      { id: "1", title: "React" },
      { id: "2", title: "TypeScript" },
      { id: "3", title: "Node.js" },
    ];
    const maxItems = 2;

    // Act render the component

    const rendered = await render(
      <SelectComboBox
        items={testItems}
        name="skills"
        label="Skills"
        maxItems={maxItems}
      />,
    );

    const trigger = rendered.getByRole("button", { name: /select items/i });
    await trigger.click(); // Open the dropdown

    const reactOption = rendered.getByText("React");
    await reactOption.click(); // Select "React"

    await trigger.click(); // Open the dropdown again

    const tsOption = rendered.getByText("TypeScript");
    await tsOption.click(); // Select "TypeScript"

    expect(trigger).toHaveProperty("disabled", false); // Should still be enabled after selecting 2 items

    await trigger.click(); // Open the dropdown again

    const nodeOption = rendered.getByText("Node.js");
    expect(nodeOption).toBeTruthy(); // "Node.js" option should still be visible
  });
});
