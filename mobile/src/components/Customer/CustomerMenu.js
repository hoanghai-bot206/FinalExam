
import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert
} from "react-native";
import { COLORS } from "../../constants/theme";

const MENU_ITEMS = [
    { title: "Dịch vụ", icon: "🚘", route: "Services" },
    { title: "Đặt lịch", icon: "📅", route: "Booking" },
    { title: "Lịch đặt", icon: "📋", route: "MyBookings" },
    { title: "Thông báo", icon: "🔔", route: "Notifications" },
    { title: "Cá nhân", icon: "👤", route: "Profile" },
];

export default function CustomerMenu({
    navigation,
    activeRoute = "Home"
}) {
    const handleNavigate = (item) => {
        try {
            navigation.navigate(item.route);
        } catch (error) {
            Alert.alert(
                "Thông báo",
                `Không thể mở màn hình ${item.title}. Vui lòng kiểm tra AppNavigator.js.`
            );
        }
    };

    return (
        <View style={styles.container}>
            {MENU_ITEMS.map((item) => {
                const active = activeRoute === item.route;

                return (
                    <TouchableOpacity
                        key={item.route}
                        style={styles.menuItem}
                        activeOpacity={0.75}
                        onPress={() => handleNavigate(item)}
                    >
                        <Text style={[
                            styles.icon,
                            active && styles.activeIcon
                        ]}>
                            {item.icon}
                        </Text>

                        <Text
                            numberOfLines={1}
                            style={[
                                styles.label,
                                active && styles.activeLabel
                            ]}
                        >
                            {item.title}
                        </Text>

                        {active && <View style={styles.activeLine} />}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 65,
        backgroundColor: COLORS.white,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.08,
        shadowRadius: 5,
        paddingHorizontal: 3,
    },
    menuItem: {
        flex: 1,
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
    },
    icon: {
        fontSize: 19,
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
