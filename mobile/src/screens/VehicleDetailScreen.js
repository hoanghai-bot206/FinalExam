
import React, { useCallback, useState } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, Alert, ActivityIndicator, ScrollView
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/api";
import { COLORS } from "../constants/theme";

export default function VehicleDetailScreen({ route, navigation }) {
    const { vehicleId } = route.params;

    const [vehicle, setVehicle] = useState(null);
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadVehicle = async () => {
        try {
            const response = await api.get(`/api/vehicles/${vehicleId}`);
            setVehicle(response.data.vehicle);
        } catch (error) {
            Alert.alert(
                "Lỗi",
                error.response?.data?.message || "Không thể tải thông tin xe."
            );
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadVehicle();
        }, [vehicleId])
    );

    const updateField = (key, value) => {
        setVehicle(prev => ({ ...prev, [key]: value }));
    };

    const handleUpdate = async () => {
        if (
            !vehicle.brand?.trim() ||
            !vehicle.model?.trim() ||
            !vehicle.licensePlate?.trim()
        ) {
            return Alert.alert("Thông báo", "Hãng xe, dòng xe và biển số không được để trống.");
        }

        const year = Number(vehicle.year);
        if (
            !Number.isInteger(year) ||
            year < 1900 ||
            year > new Date().getFullYear() + 1
        ) {
            return Alert.alert("Thông báo", "Năm sản xuất không hợp lệ.");
        }

        try {
            setSaving(true);

            const response = await api.put(`/api/vehicles/${vehicleId}`, {
                brand: vehicle.brand.trim(),
                model: vehicle.model.trim(),
                licensePlate: vehicle.licensePlate.trim().toUpperCase(),
                color: (vehicle.color || "").trim(),
                year
            });

            setVehicle(response.data.vehicle);
            setEditing(false);
            Alert.alert("Thành công", response.data.message || "Đã cập nhật xe.");
        } catch (error) {
            Alert.alert(
                "Cập nhật thất bại",
                error.response?.data?.message || error.message
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            "Xóa phương tiện",
            `Bạn có chắc muốn xóa xe ${vehicle?.brand} ${vehicle?.model} (${vehicle?.licensePlate})?`,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa xe",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await api.delete(`/api/vehicles/${vehicleId}`);
                            Alert.alert("Thành công", "Đã xóa phương tiện.", [
                                { text: "OK", onPress: () => navigation.goBack() }
                            ]);
                        } catch (error) {
                            Alert.alert(
                                "Xóa thất bại",
                                error.response?.data?.message || error.message
                            );
                        }
                    }
                }
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.orange} />
            </View>
        );
    }

    if (!vehicle) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>Không tìm thấy phương tiện.</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.vehicleHeader}>
                <Text style={styles.carIcon}>🚘</Text>
                <Text style={styles.vehicleName}>
                    {vehicle.brand} {vehicle.model}
                </Text>
                <Text style={styles.plate}>{vehicle.licensePlate}</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.heading}>
                    {editing ? "Chỉnh sửa thông tin xe" : "Thông tin phương tiện"}
                </Text>

                <Field label="Hãng xe" value={vehicle.brand}
                    editable={editing}
                    onChangeText={v => updateField("brand", v)} />

                <Field label="Dòng xe" value={vehicle.model}
                    editable={editing}
                    onChangeText={v => updateField("model", v)} />

                <Field label="Biển số xe" value={vehicle.licensePlate}
                    editable={editing}
                    autoCapitalize="characters"
                    onChangeText={v => updateField("licensePlate", v.toUpperCase())} />

                <Field label="Màu xe" value={vehicle.color || ""}
                    editable={editing}
                    onChangeText={v => updateField("color", v)} />

                <Field label="Năm sản xuất" value={String(vehicle.year || "")}
                    editable={editing}
                    keyboardType="numeric"
                    onChangeText={v => updateField("year", v)} />
            </View>

            {editing ? (
                <>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={handleUpdate}
                        disabled={saving}
                    >
                        {saving
                            ? <ActivityIndicator color={COLORS.white} />
                            : <Text style={styles.primaryText}>Lưu thay đổi</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => {
                            setEditing(false);
                            loadVehicle();
                        }}
                    >
                        <Text style={styles.cancelText}>Hủy chỉnh sửa</Text>
                    </TouchableOpacity>
                </>
            ) : (
                <>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => setEditing(true)}
                    >
                        <Text style={styles.primaryText}>Chỉnh sửa phương tiện</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={handleDelete}
                    >
                        <Text style={styles.deleteText}>Xóa phương tiện</Text>
                    </TouchableOpacity>
                </>
            )}
        </ScrollView>
    );
}

function Field({ label, value, editable, ...props }) {
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={[styles.input, !editable && styles.readOnly]}
                value={value}
                editable={editable}
                placeholderTextColor={COLORS.muted}
                {...props}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: 18, paddingBottom: 35 },
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    error: { color: COLORS.danger },
    vehicleHeader: {
        backgroundColor: COLORS.navy, borderRadius: 16,
        padding: 25, alignItems: "center", marginBottom: 16
    },
    carIcon: { fontSize: 48, marginBottom: 10 },
    vehicleName: { color: COLORS.white, fontSize: 21, fontWeight: "bold" },
    plate: { color: COLORS.orange, fontWeight: "bold", fontSize: 17, marginTop: 8 },
    card: { backgroundColor: COLORS.white, borderRadius: 14, padding: 17 },
    heading: { color: COLORS.navy, fontWeight: "bold", fontSize: 17, marginBottom: 8 },
    field: { marginTop: 13 },
    label: { color: COLORS.text, fontWeight: "600", marginBottom: 7 },
    input: {
        backgroundColor: COLORS.white, borderWidth: 1,
        borderColor: COLORS.border, borderRadius: 9,
        padding: 12, color: COLORS.text
    },
    readOnly: { backgroundColor: "#F0F2F5" },
    primaryButton: {
        backgroundColor: COLORS.orange, borderRadius: 10,
        padding: 15, alignItems: "center", marginTop: 18
    },
    primaryText: { color: COLORS.white, fontWeight: "bold" },
    cancelButton: {
        padding: 14, alignItems: "center", marginTop: 5
    },
    cancelText: { color: COLORS.muted, fontWeight: "600" },
    deleteButton: {
        borderWidth: 1, borderColor: COLORS.danger,
        borderRadius: 10, padding: 15,
        alignItems: "center", marginTop: 12
    },
    deleteText: { color: COLORS.danger, fontWeight: "bold" }
});