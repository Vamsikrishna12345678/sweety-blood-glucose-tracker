import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

// Request interceptor

api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Response interceptor

api.interceptors.response.use(

    (response) => response,

    (error) => {

        const isAuthRequest =
            error.config?.url === "/auth/login" ||
            error.config?.url === "/auth/register";

        if (
            error.response?.status === 401 &&
            !isAuthRequest
        ) {

            localStorage.removeItem("token");

            if (window.location.pathname !== "/login") {
                window.location.replace("/login");
            }

        }

        return Promise.reject(error);
    }
);

export default api;