import type { MetaArgs } from "react-router";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export default function Admin() {
  return (
    <div>
      <h1>Dashboard goes here</h1>
    </div>
  );
}
