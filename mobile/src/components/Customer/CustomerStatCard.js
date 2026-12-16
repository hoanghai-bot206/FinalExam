
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../../constants/theme";

export default function CustomerStatCard({
    title,
    value,
    icon,
    color = COLORS.orange,
    description
}) {
    return (
        <View style={styles.card}>
            <View style={styles.top}>
                <View style={[styles.iconBox, { backgroundColor: `${color}18` }]}>
                    <Text style={styles.icon}>{icon}</Text>
                </View>
                <Text style={styles.description}>{description || ""}</Text>
            </View>

            <Text style={styles.value} numberOfLines={1}>
                {value ?? 0}
            </Text>

            <Text style={styles.title}>{title}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minHeight: 120,
        backgroundColor: COLORS.white,
        borderRadius: 15,
        padding: 13,
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 5,
    },
    top: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    icon: {
        fontSize: 20,
    },
    description: {
        fontSize: 10,
        color: COLORS.muted,
    },
    value: {
        fontSize: 23,
        fontWeight: "bold",
        color: COLORS.navy,
        marginTop: 10,
    },
    title: {
        fontSize: 12,
        color: COLORS.muted,
        marginTop: 4,
        fontWeight: "500",
    },
});
