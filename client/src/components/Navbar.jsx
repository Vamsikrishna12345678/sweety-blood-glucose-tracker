import { NavLink } from "react-router-dom";
import useAuth from "../context/useAuth";
import Logo from "./Logo";

function Navbar() {

    const { user, logout } = useAuth();

    return (
        <nav className="navbar navbar-dark sweety-navbar">

            <div className="container sweety-nav-container">

                <NavLink
                    to="/dashboard"
                    className="navbar-brand sweety-brand"
                >
                    <Logo variant="light" size={42} />

                    <span>Sweety</span>
                </NavLink>

                <div className="sweety-nav-links">

                    <NavLink
                        to="/dashboard"
                        className="nav-link"
                    >
                        <i className="bi bi-grid-1x2" aria-hidden="true"></i>
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/readings"
                        className="nav-link"
                    >
                        <i className="bi bi-activity" aria-hidden="true"></i>
                        Readings
                    </NavLink>

                    <NavLink
                        to="/reports"
                        className="nav-link"
                    >
                        <i className="bi bi-bar-chart-line" aria-hidden="true"></i>
                        Reports
                    </NavLink>

                </div>

                <div className="sweety-nav-user">

                    <span className="nav-username">
                        <i className="bi bi-person-circle" aria-hidden="true"></i>
                        {user?.name}
                    </span>

                    <button
                        type="button"
                        className="btn btn-outline-light btn-sm nav-logout"
                        onClick={logout}
                    >
                        <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                        Logout
                    </button>

                </div>

            </div>

        </nav>
    );
}

export default Navbar;