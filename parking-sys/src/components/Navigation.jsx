import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/slots", label: "Slots" },
  { to: "/entry", label: "Vehicle Entry" },
  { to: "/exit", label: "Vehicle Exit" },
];

function Navigation() {
  return (
    <nav className="nav">
      <div>
        <p className="eyebrow">Alaya Land</p>
        <h1 className="brand">SlotPilot</h1>
      </div>

      <div className="nav-links">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default Navigation;
