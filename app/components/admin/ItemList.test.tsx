import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import ItemList from "./ItemList";

// Mock DeleteItemForm
vi.mock("~/components/admin/DeleteItemForm", () => ({
  default: ({ itemId }: { itemId: string }) => (
    <button data-testid={`delete-${itemId}`}>Delete</button>
  ),
}));

// Mock EditItemForm
vi.mock("~/components/admin/ItemListEditForm", () => ({
  default: ({ itemId }: { itemId: string }) => (
    <button data-testid={`edit-${itemId}`}>Edit</button>
  ),
}));

describe("ItemList", () => {
  test("renders the title", async () => {
    const { getByText } = await render(
      <ItemList
        title="Test Items"
        location="test-location"
        list={[{ _id: "507f1f77bcf86cd799439011", title: "Test Item 1" }]}
      />,
    );
    await expect.element(getByText("Test Items")).toBeInTheDocument();
  });

  test("renders items from the list", async () => {
    const { getByText } = await render(
      <ItemList
        title="Test Items"
        location="test-location"
        list={[
          { _id: "507f1f77bcf86cd799439011", title: "First Item" },
          { _id: "507f1f77bcf86cd799439012", title: "Second Item" },
        ]}
      />,
    );
    await expect.element(getByText("First Item")).toBeInTheDocument();
    await expect.element(getByText("Second Item")).toBeInTheDocument();
  });

  test("renders items with question property", async () => {
    const { getByText } = await render(
      <ItemList
        title="Test Questions"
        location="test-location"
        list={[
          { _id: "507f1f77bcf86cd799439011", question: "What is your name?" },
        ]}
      />,
    );
    await expect.element(getByText("What is your name?")).toBeInTheDocument();
  });

  test("sorts items alphabetically", async () => {
    const { container } = await render(
      <ItemList
        title="Test Items"
        location="test-location"
        list={[
          { _id: "507f1f77bcf86cd799439011", title: "Zebra" },
          { _id: "507f1f77bcf86cd799439012", title: "Apple" },
          { _id: "507f1f77bcf86cd799439013", title: "Mango" },
        ]}
      />,
    );
    const items = container.querySelectorAll("tbody tr");
    expect(items[0].textContent).toContain("Apple");
    expect(items[1].textContent).toContain("Mango");
    expect(items[2].textContent).toContain("Zebra");
  });

  test("does not show pagination with 10 or fewer items", async () => {
    const { container } = await render(
      <ItemList
        title="Test Items"
        location="test-location"
        list={Array.from({ length: 10 }, (_, i) => ({
          _id: `507f1f77bcf86cd79943901${i}`,
          title: `Item ${i}`,
        }))}
      />,
    );
    // Pagination should not be rendered
    const pagination = container.querySelector('nav[aria-label="pagination"]');
    expect(pagination).toBeNull();
  });

  test("shows pagination with more than 10 items", async () => {
    const { container } = await render(
      <ItemList
        title="Test Items"
        location="test-location"
        list={Array.from({ length: 15 }, (_, i) => ({
          _id: `507f1f77bcf86cd79943901${i}`,
          title: `Item ${i}`,
        }))}
      />,
    );
    // Pagination should be rendered
    const pagination = container.querySelector('nav[aria-label="pagination"]');
    expect(pagination).not.toBeNull();
  });

  test("displays only 10 items per page", async () => {
    const { container } = await render(
      <ItemList
        title="Test Items"
        location="test-location"
        list={Array.from({ length: 15 }, (_, i) => ({
          _id: `507f1f77bcf86cd79943901${i}`,
          title: `Item ${i}`,
        }))}
      />,
    );
    const items = container.querySelectorAll("tbody tr");
    expect(items.length).toBe(10);
  });
});
