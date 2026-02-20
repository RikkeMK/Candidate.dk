import { Input } from "~/components/ui/input";
import { Checkbox } from "~/components/ui/checkbox";
import { Form, useSubmit } from "react-router";

interface CompanyFilterSidebarProps {
  currentFilters: URLSearchParams;
}

export default function CompanyFilterSidebar({
  currentFilters,
}: CompanyFilterSidebarProps) {
  const submit = useSubmit();

  const handleFormChange = (event: React.FormEvent<HTMLFormElement>) => {
    submit(event.currentTarget, { preventScrollReset: true, replace: true });
  };

  const currentWorkLocation = currentFilters.get("workLocation") || "any";
  const currentSort = currentFilters.get("sort") || "none";

  return (
    <div className="w-full space-y-4">
      <Form
        method="get"
        className="w-full space-y-4"
        id="company-filter-form"
        onChange={handleFormChange}
      >
        {/* Hidden inputs to preserve other filters */}
        {Array.from(currentFilters.entries()).map(([key, value]) =>
          ["workLocation", "sort", "postalCode"].includes(key) ? null : (
            <input
              key={`${key}-${value}`}
              type="hidden"
              name={key}
              value={value}
            />
          ),
        )}

        {/* Work Location */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Work Location</h3>
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <Checkbox
                name="workLocation"
                value="any"
                defaultChecked={currentWorkLocation === "any"}
              />
              <span className="text-sm">Any location</span>
            </label>
            <label className="flex items-center gap-2">
              <Checkbox
                name="workLocation"
                value="onsite"
                defaultChecked={currentWorkLocation === "onsite"}
              />
              <span className="text-sm">Onsite</span>
            </label>
            <label className="flex items-center gap-2">
              <Checkbox
                name="workLocation"
                value="remote"
                defaultChecked={currentWorkLocation === "remote"}
              />
              <span className="text-sm">Remote</span>
            </label>
            <label className="flex items-center gap-2">
              <Checkbox
                name="workLocation"
                value="hybrid"
                defaultChecked={currentWorkLocation === "hybrid"}
              />
              <span className="text-sm">Hybrid</span>
            </label>
          </div>
        </div>

        {/* Postal Code */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Postal Code</h3>
          <Input
            id="postalCode"
            name="postalCode"
            placeholder="E.g. 8000"
            defaultValue={currentFilters.get("postalCode") || ""}
          />
        </div>

        {/* Sort */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Sort</h3>
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="sort"
                value="none"
                defaultChecked={currentSort === "none"}
                className="h-4 w-4 text-blue-600"
              />
              <span className="text-sm">No sort</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="sort"
                value="newest"
                defaultChecked={currentSort === "newest"}
                className="h-4 w-4 text-blue-600"
              />
              <span className="text-sm">Newest</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="sort"
                value="name"
                defaultChecked={currentSort === "name"}
                className="h-4 w-4 text-blue-600"
              />
              <span className="text-sm">Name (A-Z)</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="sort"
                value="zip"
                defaultChecked={currentSort === "zip"}
                className="h-4 w-4 text-blue-600"
              />
              <span className="text-sm">Postal Code</span>
            </label>
          </div>
        </div>
      </Form>
    </div>
  );
}
