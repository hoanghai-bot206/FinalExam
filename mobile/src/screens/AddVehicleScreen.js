
import React, { useState } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, Alert, ActivityIndicator, ScrollView
} from "react-native";
import api from "../api/api";
import { COLORS } from "../constants/theme";

export default function AddVehicleScreen({ navigation }) {
    const [form, setForm] = useState({
        brand: "",
        model: "",
        licensePlate: "",
        color: "",
        year: String(new Date().getFullYear())
    });

    const [saving, setSaving] = useState(false);

    const updateField = (key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    const handleAdd = async () => {
        if (!form.brand.trim() || !form.model.trim() || !form.licensePlate.trim()) {
            return Alert.alert("Thông báo", "Vui lòng nhập hãng xe, dòng xe và biển số.");
        }

        const year = Number(form.year);
        if (
            !Number.isInteger(year) ||
            year < 1900 ||
            year > new Date().getFullYear() + 1
        ) {
            return Alert.alert("Thông báo", "Năm sản xuất không hợp lệ.");
        }

        try {
            setSaving(true);

            const response = await api.post("/api/vehicles", {
                brand: form.brand.trim(),
                model: form.model.trim(),
                licensePlate: form.licensePlate.trim().toUpperCase(),
                color: form.color.trim(),
                year
            });

            Alert.alert(
                "Thành công",
                response.data.message || "Đã thêm phương tiện.",
                [{ text: "OK", onPress: () => navigation.goBack() }]
            );
        } catch (error) {
            Alert.alert(
                "Thêm xe thất bại",
                error.response?.data?.message || error.message
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.heading}>Thêm phương tiện</Text>
            <Text style={styles.description}>
                Nhập thông tin xe để sử dụng khi đặt lịch chăm sóc xe.
            </Text>

            <Field label="Hãng xe *" value={form.brand}
                onChangeText={v => updateField("brand", v)}
                placeholder="Ví dụ: VinFast" />

            <Field label="Dòng xe *" value={form.model}
                onChangeText={v => updateField("model", v)}
                placeholder="Ví dụ: VF 5" />

            <Field label="Biển số xe *" value={form.licensePlate}
                onChangeText={v => updateField("licensePlate", v.toUpperCase())}
                placeholder="Ví dụ: 79A12345"
                autoCapitalize="characters" />

            <Field label="Màu xe" value={form.color}
                onChangeText={v => updateField("color", v)}
                placeholder="Ví dụ: Trắng" />

            <Field label="Năm sản xuất" value={form.year}
                onChangeText={v => updateField("year", v)}
                placeholder="Ví dụ: 2026"
                keyboardType="numeric" />

            <TouchableOpacity
                style={styles.button}
                onPress={handleAdd}
                disabled={saving}
            >
                {saving
                    ? <ActivityIndicator color={COLORS.white} />
                    : <Text style={styles.buttonText}>Lưu phương tiện</Text>}
            </TouchableOpacity>
        </ScrollView>
    );
}

function Field({ label, ...props }) {
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={styles.input}
                placeholderTextColor={COLORS.muted}
                {...props}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: 20, paddingBottom: 35 },
    heading: { fontSize: 23, fontWeight: "bold", color: COLORS.navy },
    description: { color: COLORS.muted, marginTop: 8, marginBottom: 15 },
    field: { marginTop: 14 },
    label: { color: COLORS.text, fontWeight: "600", marginBottom: 8 },
    input: {
        backgroundColor: COLORS.white, borderWidth: 1,
        borderColor: COLORS.border, borderRadius: 10,
        padding: 14, color: COLORS.text, fontSize: 15
    },
    button: {
        backgroundColor: COLORS.orange, borderRadius: 10,
        padding: 16, alignItems: "center", marginTop: 28
    },
    buttonText: { color: COLORS.white, fontWeight: "bold" }
});