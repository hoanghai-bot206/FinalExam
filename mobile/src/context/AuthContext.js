
import React, {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Khôi phục đăng nhập
    useEffect(() => {
        const restoreSession = async () => {
            try {
                const token = await AsyncStorage.getItem("token");
                const savedUser = await AsyncStorage.getItem("user");

                if (token && savedUser) {
                    const parsedUser = JSON.parse(savedUser);

                    if (["customer", "admin"].includes(parsedUser.role)) {
                        setUser(parsedUser);
                    } else {
                        await AsyncStorage.multiRemove(["token", "user"]);
                    }
                } else {
                    await AsyncStorage.multiRemove(["token", "user"]);
                }
            } catch (error) {
                console.log("Restore session error:", error.message);
                await AsyncStorage.multiRemove(["token", "user"]);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    // Đăng nhập
    const login = async (email, password) => {
        const response = await api.post("/api/auth/login", {
            email: email.trim().toLowerCase(),
            password
        });

        const { token, user: userData } = response.data;

        if (!token || !userData) {
            throw new Error("Backend không trả về thông tin đăng nhập.");
        }

        if (!["customer", "admin"].includes(userData.role)) {
            throw new Error("Vai trò tài khoản không hợp lệ.");
        }

        await AsyncStorage.multiSet([
            ["token", token],
            ["user", JSON.stringify(userData)]
        ]);

        setUser(userData);
        return userData;
    };

    // Đăng ký
    const register = async (data) => {
        const response = await api.post("/api/auth/register", {
            name: data.name.trim(),
            email: data.email.trim().toLowerCase(),
            phone: data.phone.trim(),
            password: data.password
        });

        return response.data;
    };

    // Cập nhật hồ sơ cá nhân
    const updateProfile = async (data) => {
        const response = await api.put("/api/users/profile", {
            name: data.name.trim(),
            phone: data.phone.trim()
        });

        const updatedUser = response.data.user;

        if (!updatedUser) {
            throw new Error("Backend không trả về hồ sơ mới.");
        }

        await AsyncStorage.setItem(
            "user",
            JSON.stringify(updatedUser)
        );

        setUser(updatedUser);

        return updatedUser;
    };

    // Lấy lại hồ sơ mới nhất từ Backend
    const refreshProfile = async () => {
        const response = await api.get("/api/users/profile");
        const updatedUser = response.data.user;

        if (updatedUser) {
            await AsyncStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            setUser(updatedUser);
        }

        return updatedUser;
    };

    // Đăng xuất
    const logout = async () => {
        await AsyncStorage.multiRemove(["token", "user"]);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    refreshProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin"
}}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth phải nằm bên trong AuthProvider.");
    }

    return context;
};
