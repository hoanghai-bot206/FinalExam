
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import api from "../api/api";
import { COLORS } from "../constants/theme";

const CATEGORY_NAMES = {
  wash: "Rửa xe",
  interior: "Vệ sinh nội thất",
  polishing: "Đánh bóng",
  ceramic: "Phủ ceramic",
  maintenance: "Bảo dưỡng"
};

export default function ServicesScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadServices = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      // Public / No Auth
      const response = await api.get("/api/services");

      const data = response.data?.services || [];

      setServices(
        data.filter((service) => service.status === "active")
      );
    } catch (err) {
      console.log(
        "Lỗi tải dịch vụ:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        "Không thể tải danh sách dịch vụ. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, [])
  );

  const formatPrice = (price) => {
    return `${Number(price || 0).toLocaleString("vi-VN")} đ`;
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.orange} />
        <Text style={styles.loadingText}>Đang tải dịch vụ...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadServices(true)}
          colors={[COLORS.orange]}
        />
      }
    >
      <View style={styles.intro}>
        <Text style={styles.heading}>Dịch vụ AutoCare</Text>
        <Text style={styles.subheading}>
          Lựa chọn dịch vụ phù hợp để chăm sóc chiếc xe của bạn.
        </Text>
      </View>

      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity onPress={() => loadServices()}>
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      )}

      {!error && services.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Chưa có dịch vụ</Text>
          <Text style={styles.emptyText}>
            Hiện tại chưa có dịch vụ nào đang hoạt động.
          </Text>
        </View>
      )}

      {services.map((service) => (
        <View key={service._id} style={styles.card}>
          {service.image ? (
            <Image
              source={{ uri: service.image }}
              style={styles.serviceImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderIcon}>🚘</Text>
              <Text style={styles.placeholderText}>AUTOCARE</Text>
            </View>
          )}

          <View style={styles.cardBody}>
            <Text style={styles.category}>
              {CATEGORY_NAMES[service.category] || "Dịch vụ chăm sóc xe"}
            </Text>

            <Text style={styles.serviceName}>{service.name}</Text>

            <Text style={styles.description}>
              {service.description || "Dịch vụ chăm sóc xe chuyên nghiệp."}
            </Text>

            <View style={styles.infoRow}>
              <Text style={styles.duration}>
                ⏱ {service.duration || 0} phút
              </Text>

              <Text style={styles.price}>
                {formatPrice(service.price)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.bookButton}
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate("Booking", {
                  serviceId: service._id
                })
              }
            >
              <Text style={styles.bookButtonText}>
                ĐẶT DỊCH VỤ
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  content: {
    padding: 16,
    paddingBottom: 30
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.muted
  },
  intro: {
    marginBottom: 18
  },
  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: COLORS.navy
  },
  subheading: {
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: 7
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    marginBottom: 18,
    overflow: "hidden",
    elevation: 2
  },
  serviceImage: {
    width: "100%",
    height: 110
  },
  imagePlaceholder: {
    height: 110,
    backgroundColor: "#E8EEF5",
    justifyContent: "center",
    alignItems: "center"
  },
  placeholderIcon: {
    fontSize: 30
  },
  placeholderText: {
    color: COLORS.navy,
    fontWeight: "bold",
    marginTop: 4
  },
  cardBody: {
    padding: 16
  },
  category: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: "bold"
  },
  serviceName: {
    color: COLORS.navy,
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 5
  },
  description: {
    color: COLORS.muted,
    lineHeight: 20,
    marginTop: 8
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 14
  },
  duration: {
    color: COLORS.muted,
    fontSize: 13
  },
  price: {
    color: COLORS.orange,
    fontSize: 17,
    fontWeight: "bold"
  },
  bookButton: {
    backgroundColor: COLORS.orange,
    padding: 13,
    borderRadius: 9,
    alignItems: "center"
  },
  bookButtonText: {
    color: COLORS.white,
    fontWeight: "bold"
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    padding: 16,
    borderRadius: 10
  },
  errorText: {
    color: "#DC2626"
  },
  retryText: {
    color: COLORS.navy,
    fontWeight: "bold",
    marginTop: 10
  },
  emptyBox: {
    backgroundColor: COLORS.white,
    padding: 22,
    borderRadius: 12,
    alignItems: "center"
  },
  emptyTitle: {
    color: COLORS.navy,
    fontWeight: "bold",
    fontSize: 17
  },
  emptyText: {
    color: COLORS.muted,
    marginTop: 7,
    textAlign: "center"
  }
});
