import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

function AppLayout() {

    return (
        <>
            <Navbar />

            <main className="container py-4">
                <Outlet />
            </main>
        </>
    );
}

export default AppLayout;