import { Link, NavLink } from "react-router-dom";
import { Shield } from "lucide-react";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/analyzer", label: "Account Watch" },
  { to: "/incidents", label: "Incidents" },
  { to: "/emergency", label: "Check-Ins" },
  { to: "/community", label: "Community" },
  { to: "/auth", label: "Account" },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <Shield size={20} />
        <span>SafeSignal</span>
      </Link>
      <nav className="nav-links">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
