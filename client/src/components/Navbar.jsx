import { NavLink } from "react-router-dom";
import useAuth from "../context/useAuth";

function Navbar() {

    const { user, logout } = useAuth();

    return (
        <nav className="navbar navbar-dark sweety-navbar">

            <div className="container">

                <NavLink
                    to="/dashboard"
                    className="navbar-brand fw-bold fs-3"
                >
                    Sweety
                </NavLink>

                <div className="d-flex flex-wrap gap-3 align-items-center">

                    <NavLink
                        to="/dashboard"
                        className="nav-link"
                    >
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/readings"
                        className="nav-link"
                    >
                        Readings
                    </NavLink>

                    <NavLink
                        to="/reports"
                        className="nav-link"
                    >
                        Reports
                    </NavLink>

                </div>

                <div className="d-flex align-items-center gap-3">

                    <span className="text-white">
                        {user?.name}
                    </span>

                    <button
                        className="btn btn-outline-light btn-sm"
                        onClick={logout}
                    >
                        Logout
                    </button>

                </div>

            </div>

        </nav>
    );
}

export default Navbar;