import { NavLink, Outlet } from "react-router";

export default function Admin() {
  return (
    <div className="flex flex-row border-1 border-red-500 mx-auto max-w-6xl">
      <h1>Sidebar</h1>
      <ul>
        <li>
          <NavLink to="/admin/candidates">Candidates</NavLink>
        </li>
        <li>
          <NavLink to="/admin/recruiters">Recruiters</NavLink>
        </li>
        <li>
          <NavLink to="/admin/companies">Companies</NavLink>
        </li>
        <li>
          <NavLink to="/admin/admins">Admins</NavLink>
        </li>
        <li>
          <NavLink to="/admin/skills">Skills</NavLink>
        </li>
        <li>
          <NavLink to="/admin/programs">Programs</NavLink>
        </li>
        <li>
          <NavLink to="/admin/prompts">Prompts</NavLink>
        </li>
        <li>
          <NavLink to="/admin/competences">Personal Competences</NavLink>
        </li>
        <li>
          <NavLink to="/admin/educations">Educations</NavLink>
        </li>
        <li>
          <NavLink to="/admin/posts">Posts</NavLink>
        </li>
      </ul>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
