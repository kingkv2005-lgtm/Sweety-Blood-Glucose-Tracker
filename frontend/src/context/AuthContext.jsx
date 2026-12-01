import {
    createContext,
    useContext,
    useState
} from "react";

import api from "../api/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        try {
            const storedUser = localStorage.getItem("user");

            return storedUser
                ? JSON.parse(storedUser)
                : null;

        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    // Login
    async function login(email, password) {

        const response = await api.post("/auth/login", {
            email,
            password
        });

        const {
            user: loggedInUser,
            token: authToken
        } = response.data;

        localStorage.setItem("token", authToken);

        localStorage.setItem(
            "user",
            JSON.stringify(loggedInUser)
        );

        setUser(loggedInUser);
        setToken(authToken);

        return loggedInUser;
    }

    // Register
    async function register(name, email, password) {

        const response = await api.post("/auth/register", {
            name,
            email,
            password
        });

        return response.data;
    }

    // Logout
    function logout() {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setToken(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                register,
                logout,
                isAuthenticated: Boolean(user && token)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}