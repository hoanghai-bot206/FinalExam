
import React from "react";
import { TouchableOpacity, Text } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAuth } from "../context/AuthContext";

// Đăng nhập / Đăng ký
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";

// Customer
import HomeScreen from "../screens/HomeScreen";
import ServicesScreen from "../screens/ServicesScreen";
import BookingScreen from "../screens/BookingScreen";
import MyBookingsScreen from "../screens/MyBookingsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import EditProfileScreen from "../screens/EditProfileScreen";
import ChangePasswordScreen from "../screens/ChangePasswordScreen";
import AddVehicleScreen from "../screens/AddVehicleScreen";
import VehicleDetailScreen from "../screens/VehicleDetailScreen";
import NotificationsScreen from "../screens/NotificationsScreen";

// Admin
import AdminDashboardScreen from "../screens/AdminDashboardScreen";
import ManageUsersScreen from "../screens/admin/ManageUsersScreen";
import ManageServices from "../screens/admin/ManageServices";
import ManageBookingsScreen from "../screens/admin/ManageBookingsScreen";
import ManagePayments from "../screens/admin/ManagePayments";
import ManageReviews from "../screens/admin/ManageReviews";
import ManageNotifications from "../screens/admin/ManageNotifications";

const Stack = createNativeStackNavigator();

function LogoutButton({ logout }) {
    return (
        <TouchableOpacity
            onPress={logout}
            style={{ marginRight: 12 }}
        >
            <Text style={{ color: "#FF851B", fontWeight: "bold" }}>
                Đăng xuất
            </Text>
        </TouchableOpacity>
    );
}

export default function AppNavigator() {
    const { user, logout } = useAuth();

    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: {
                    backgroundColor: "#14263D",
                },
                headerTintColor: "#FFFFFF",
                headerTitleStyle: {
                    fontWeight: "bold",
                },
                headerBackTitle: "Quay lại",
            }}
        >
            {!user ? (
                <>
                    <Stack.Screen
                        name="Login"
                        component={LoginScreen}
                        options={{
                            title: "Đăng nhập",
                            headerShown: false,
                        }}
                    />

                    <Stack.Screen
                        name="Register"
                        component={RegisterScreen}
                        options={{
                            title: "Đăng ký",
                        }}
                    />
                </>
            ) : user.role === "admin" ? (
                <>
                    <Stack.Screen
                        name="AdminDashboard"
                        component={AdminDashboardScreen}
                        options={{
                            title: "AUTO CARE ADMIN",
                            headerRight: () => (
                                <LogoutButton logout={logout} />
                            ),
                        }}
                    />

                    <Stack.Screen
                        name="ManageUsers"
                        component={ManageUsersScreen}
                        options={{
                            title: "Quản lý người dùng",
                            headerShown: false,
                        }}
                    />

                    <Stack.Screen
                        name="ManageServices"
                        component={ManageServices}
                        options={{
                            title: "Quản lý dịch vụ",
                            headerShown: false,
                        }}
                    />

                    <Stack.Screen
                        name="ManageBookings"
                        component={ManageBookingsScreen}
                        options={{
                            title: "Quản lý lịch đặt",
                            headerShown: false,
                        }}
                    />

                    <Stack.Screen
                        name="ManagePayments"
                        component={ManagePayments}
                        options={{
                            title: "Quản lý thanh toán",
                            headerShown: false,
                        }}
                    />

                    <Stack.Screen
                        name="ManageReviews"
                        component={ManageReviews}
                        options={{
                            title: "Quản lý đánh giá",
                            headerShown: false,
                        }}
                    />

                    <Stack.Screen
                        name="ManageNotifications"
                        component={ManageNotifications}
                        options={{
                            title: "Quản lý thông báo",
                            headerShown: false,
                        }}
                    />
                </>
            ) : (
                <>
                    <Stack.Screen
                        name="Home"
                        component={HomeScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="Services"
                        component={ServicesScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="Booking"
                        component={BookingScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="MyBookings"
                        component={MyBookingsScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="Profile"
                        component={ProfileScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="EditProfile"
                        component={EditProfileScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="ChangePassword"
                        component={ChangePasswordScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="AddVehicle"
                        component={AddVehicleScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="VehicleDetail"
                        component={VehicleDetailScreen}
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="Notifications"
                        component={NotificationsScreen}
                        options={{ headerShown: false }}
                    />
                </>
            )}
        </Stack.Navigator>
    );
}
