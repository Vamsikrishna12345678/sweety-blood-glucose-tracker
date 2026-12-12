import { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import api from "../api/axios";

function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const checkAuth = async () => {

            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/profile");

                setUser(response.data.user);

            } catch (error) {
                console.error("Authentication check failed:", error.message);

                localStorage.removeItem("token");
                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        checkAuth();

    }, []);

    const login = async (email, password) => {

        const response = await api.post("/auth/login", {
            email,
            password
        });

        localStorage.setItem("token", response.data.token);

        setUser(response.data.user);

        return response.data;
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;