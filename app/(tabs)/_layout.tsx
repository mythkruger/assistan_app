// app/(tabs)/_layout.tsx
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// 🌟 YENİ: Firebase çıkış işlemleri ve kullanıcı bilgisi için importlar
import { signOut } from "firebase/auth";
import { auth } from "../../firebaseConfig";

export default function TabLayout() {
  // 🌟 YENİ: Profil Modalı için görünürlük state'i
  const [modalVisible, setModalVisible] = useState(false);
  const user = auth.currentUser; // Giriş yapmış güncel kullanıcı bilgisi

  // 🌟 YENİ: Çıkış yapma fonksiyonu
  const handleLogout = async () => {
    try {
      setModalVisible(false); // Önce modalı kapatıyoruz
      await signOut(auth); // Firebase oturumunu kapatıyoruz (_layout otomatik logine fırlatacak)
    } catch (error) {
      console.log("Çıkış yapılırken hata oldu:", error);
    }
  };

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: true,
          // 🌟 DEĞİŞTİ: Artık router.push ile sayfaya gitmiyor, modalı açıyor!
          headerRight: () => (
            <TouchableOpacity
              onPress={() => setModalVisible(true)} // Tıklanınca modalı aç ✨
              style={{ marginRight: 15 }}
            >
              <Ionicons
                name="person-circle-outline"
                size={28}
                color="#007aff"
              />
            </TouchableOpacity>
          ),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Asistanım",
            tabBarIcon: ({ color }) => (
              <Ionicons name="home-outline" size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "İstatistiklerim", // Baş harfini de büyüttüm çıtır durdu discrete ✨
            tabBarIcon: ({ color }) => (
              <Ionicons name="stats-chart" size={24} color={color} />
            ),
          }}
        />
      </Tabs>

      {/* 🌟 YENİ: TÜM SAYFALARIN ÜZERİNDE AÇILABİLEN PASTEL PROFİL MODALI */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        {/* Modalin dışındaki boşluğa basınca kapanması için overlay */}
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          {/* İçerik Kartı */}
          <Pressable
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Profil Avatarı - İsmin ilk harfine göre otomatik oluşur */}
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {user?.email ? user.email.charAt(0).toUpperCase() : "A"}
              </Text>
            </View>

            <Text style={styles.userEmail}>
              {user?.email || "Asistan Kullanıcısı"}
            </Text>
            <Text style={styles.userRole}>Premium Gelişim Üyesi</Text>

            <View style={styles.divider} />

            {/* Oturumu Kapat Butonu (Çıtır Pastel Pembe) */}
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Text style={styles.logoutButtonText}>Oturumu Kapat 🚪</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

// 🌟 MODAL İÇİN ŞIK PASTEL STİLLER
const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.25)", // Arkadaki sekmeleri yumuşakça karartır
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "78%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#e8f5e9", // Pastel yeşil avatar zemini
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2e7d32",
  },
  userEmail: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  userRole: {
    fontSize: 12,
    color: "#868e96",
    marginTop: 2,
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "rgba(0,0,0,0.06)",
    marginVertical: 18,
  },
  logoutButton: {
    width: "100%",
    backgroundColor: "#fff0f3", // Bizim meşhur pastel kırmızı zeminimiz
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#ffccd5",
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#da354a",
  },
});
