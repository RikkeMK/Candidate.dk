import { companies } from "../../dummydata/adminData";

export async function loader() {
  return Response.json(companies);
}

type Company = {
  name: string;
};

export default function Admin({ loaderData }: { loaderData: Company[] }) {
  const companies = loaderData;
  return (
    <div className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Companies</h1>
      <p className="text-gray-600 mb-4">Total Companies: {companies.length}</p>
      <ul className="space-y-2">
        {companies.map((companies: Company) => (
          <li
            key={companies.name}
            className="bg-white p-4 rounded shadow flex items-center justify-between"
          >
            {companies.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
