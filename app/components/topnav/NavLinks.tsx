import { NavLink } from "react-router";

export const links = [
  { title: "Companies", link: "/companies" },
  { title: "Candidates", link: "/" },
  { title: "About", link: "/about" },
];

export default function NavLinks() {
  return (
    <ul className="flex flex-col place-content-center gap-4 text-center sm:flex-row">
      {links.map((link) => (
        <li key={link.title}>
          <NavLink
            to={link.link}
            className={({ isActive }) => (isActive ? "text-blue" : "")}
          >
            {link.title}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
