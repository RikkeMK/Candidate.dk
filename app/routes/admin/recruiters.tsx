import type { MetaArgs } from "react-router";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Recruiters" },
    { name: "description", content: "Recruiters Dashboard Page" },
  ];
}

export default function Admin() {
  return (
    <div>
      <h1>Hello there</h1>
    </div>
  );
}
