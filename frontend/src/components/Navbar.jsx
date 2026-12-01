import { NavLink } from "react-router-dom";
import {
    HeartPulse,
    LayoutDashboard,
    ClipboardList,
    ChartNoAxesCombined,
    LogOut,
    UserCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {

    const { user, logout } = useAuth();

    const links = [
        {
            path: "/dashboard",
            label: "Overview",
            icon: LayoutDashboard
        },
        {
            path: "/readings",
            label: "My Readings",
            icon: ClipboardList
        },
        {
            path: "/reports",
            label: "Reports",
            icon: ChartNoAxesCombined
        }
    ];

    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <div className="sidebar-logo">
                    <HeartPulse size={26} />
                </div>
                <h2>sweety.</h2>
            </div>

            <div className="sidebar-label">
                WORKSPACE
            </div>

            <nav className="sidebar-nav">

                {links.map(({ path, label, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                            `nav-item ${isActive ? "active" : ""}`
                        }
                    >
                        <Icon size={20} />
                        <span>{label}</span>
                    </NavLink>
                ))}

            </nav>

            <div className="sidebar-bottom">

                <div className="sidebar-motivation">
                    <HeartPulse size={25} />
                    <h3>Small steps,<br />sweeter days.</h3>
                    <p>Keep tracking daily.</p>
                </div>

                <div className="sidebar-profile">

                    <UserCircle size={34} />

                    <div>
                        <strong>{user?.name}</strong>
                        <p>My account</p>
                    </div>

                </div>

                <button
                    className="logout-button"
                    onClick={logout}
                >
                    <LogOut size={19} />
                    Sign out
                </button>

            </div>

        </aside>
    );
}