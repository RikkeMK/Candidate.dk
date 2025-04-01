import type { MetaArgs } from "react-router";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Posts" },
    { name: "description", content: "Posts Dashboard Page" },
  ];
}

export default function Admin() {
  return (
    <div>
      <h1>Hello there</h1>
    </div>
  );
}
