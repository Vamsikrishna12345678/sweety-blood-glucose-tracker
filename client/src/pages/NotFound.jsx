import { Link } from "react-router-dom";
import useAuth from "../context/useAuth";

function NotFound() {

    const { user } = useAuth();

    return (
        <div className="not-found-page">

            <div className="text-center">

                <h1 className="display-1 fw-bold brand-title">
                    404
                </h1>

                <h2>Page Not Found</h2>

                <p className="text-muted">
                    The page you are looking for does not exist.
                </p>

                <Link
                    to={user ? "/dashboard" : "/login"}
                    className="btn btn-sweety"
                >
                    {user ? "Back to Dashboard" : "Back to Login"}
                </Link>

            </div>

        </div>
    );
}

export default NotFound;