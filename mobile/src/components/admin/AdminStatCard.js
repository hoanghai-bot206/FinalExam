
import React from "react";
import {
    View,
    Text,
    StyleSheet
} from "react-native";
import { COLORS } from "../../constants/theme";

export default function AdminStatCard({
    title,
    value,
    icon,
    description,
    color = COLORS.orange
}) {
    return (
        <View style={styles.card}>
            <View style={styles.top}>
                <View style={[styles.iconBox, { backgroundColor: `${color}18` }]}>
                    <Text style={styles.icon}>{icon}</Text>
                </View>

                <Text style={styles.description}>
                    {description || ""}
                </Text>
            </View>

            <Text style={styles.value} numberOfLines={1}>
                {value ?? 0}
            </Text>

            <Text style={styles.title}>
                {title}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minHeight: 125,
        backgroundColor: COLORS.white,
        borderRadius: 15,
        padding: 14,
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
        width: 38,
        height: 38,
        borderRadius: 11,
        justifyContent: "center",
        alignItems: "center",
    },

    icon: {
        fontSize: 21,
    },

    description: {
        fontSize: 10,
        color: COLORS.muted,
    },

    value: {
        fontSize: 23,
        fontWeight: "bold",
        color: COLORS.navy,
        marginTop: 12,
    },

    title: {
        fontSize: 12,
        color: COLORS.muted,
        marginTop: 4,
        fontWeight: "500",
    },
});
