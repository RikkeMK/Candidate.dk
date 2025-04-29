import { NavLink } from "react-router";

export const links = [
  { title: "Companies", link: "/companies" },
  { title: "About", link: "/about" },
  { title: "Contact", link: "/contact" },
];

export default function NavLinks() {
  return (
    <ul className="flex flex-col place-content-center gap-4 text-center sm:flex-row">
      {links.map((link) => (
        <li key={link.title}>
          <NavLink to={link.link}>{link.title}</NavLink>
        </li>
      ))}
    </ul>
  );
}
