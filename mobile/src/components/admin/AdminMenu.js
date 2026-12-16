
import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { COLORS } from "../../constants/theme";

const MENU_ITEMS = [
    { title: "Tổng quan", icon: "🏠", route: "AdminDashboard" },
    { title: "Người dùng", icon: "👥", route: "ManageUsers" },
    { title: "Dịch vụ", icon: "🚘", route: "ManageServices" },
    { title: "Đặt lịch", icon: "📅", route: "ManageBookings" },
    { title: "Thanh toán", icon: "💳", route: "ManagePayments" },
    { title: "Đánh giá", icon: "⭐", route: "ManageReviews" },
    { title: "Thông báo", icon: "🔔", route: "ManageNotifications" },
];

export default function AdminMenu({
    activeRoute = "AdminDashboard",
}) {
    const navigation = useNavigation();

    const navigateToScreen = (route, title) => {
        let currentNavigation = navigation;

        while (currentNavigation) {
            const routes =
                currentNavigation.getState()?.routeNames || [];

            if (routes.includes(route)) {
                currentNavigation.navigate(route);
                return;
            }

            currentNavigation = currentNavigation.getParent();
        }

        Alert.alert(
            "Chưa có màn hình",
            `Màn hình "${title}" (${route}) chưa được đăng ký trong AppNavigator.js.`
        );
    };

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.menuContent}
            >
                {MENU_ITEMS.map((item) => {
                    const active = activeRoute === item.route;

                    return (
                        <TouchableOpacity
                            key={item.route}
                            style={styles.menuItem}
                            activeOpacity={0.75}
                            onPress={() =>
                                navigateToScreen(item.route, item.title)
                            }
                        >
                            <Text
                                style={[
                                    styles.icon,
                                    active && styles.activeIcon,
                                ]}
                            >
                                {item.icon}
                            </Text>

                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.label,
                                    active && styles.activeLabel,
                                ]}
                            >
                                {item.title}
                            </Text>

                            {active && (
                                <View style={styles.activeLine} />
                            )}
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 65,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.08,
        shadowRadius: 5,
    },

    menuContent: {
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: 3,
    },

    menuItem: {
        minWidth: 65,
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 5,
    },

    icon: {
        fontSize: 18,
        marginBottom: 3,
        opacity: 0.65,
    },

    activeIcon: {
        opacity: 1,
    },

    label: {
        fontSize: 9,
        color: COLORS.muted,
        fontWeight: "500",
    },

    activeLabel: {
        color: COLORS.orange,
        fontWeight: "bold",
    },

    activeLine: {
        position: "absolute",
        top: 0,
        width: 25,
        height: 3,
        backgroundColor: COLORS.orange,
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
    },
});
