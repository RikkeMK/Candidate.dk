import { Checkbox } from "~/components/ui/checkbox";

/*===============================================
=         This filter sidebar is hardcoded for now, but needs to be 
updated with skills and programs from the database.            =
===============================================*/

export default function FilterSidebar() {
  return (
    <div className="w-full md:w-1/3 space-y-4">
      {/* Education Section */}
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-medium mb-4">Educations</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <Checkbox id="multimedia" />
            <span className="text-sm">Multimedia Design</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="digital-concept" />
            <span className="text-sm">Digital Concept Development</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="web-dev" />
            <span className="text-sm">Web Development</span>
          </label>
        </div>
      </div>

      {/* Skills Section */}
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-medium mb-4">Skills</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <Checkbox id="backend" />
            <span className="text-sm">Backend development</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="copywriting" />
            <span className="text-sm">Copywriting</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="ecommerce" />
            <span className="text-sm">E-commerce</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="frontend" />
            <span className="text-sm">Frontend development</span>
          </label>
        </div>
        <button className="text-sm text-gray-700 mt-3 hover:underline">
          Show more
        </button>
      </div>

      {/* Programs Section */}
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-medium mb-4">Programs</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <Checkbox id="after-effects" />
            <span className="text-sm">Adobe After Effects</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="illustrator" />
            <span className="text-sm">Adobe Illustrator</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="indesign" />
            <span className="text-sm">Adobe InDesign</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox id="photoshop" />
            <span className="text-sm">Adobe Photoshop</span>
          </label>
        </div>
        <button className="text-sm text-gray-700 mt-3 hover:underline">
          Show more
        </button>
      </div>
    </div>
  );
}
