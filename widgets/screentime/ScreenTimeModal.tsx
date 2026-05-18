// widgets/screentime/ScreenTimeModal.tsx
import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Firebase entegrasyonu için
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export interface AppUsageItem {
  name: string;
  duration: string; // "1 sa 30 dk" gibi
  percentage: number;
  color: string;
  icon: string;
  minutes?: number; // Hesaplamaları kolaylaştırmak için gizli dakika alanı
}

interface ScreenTimeModalProps {
  isVisible: boolean;
  onClose: () => void;
  usageData: AppUsageItem[];
  totalTime: string;
}

// Yardımcı Fonksiyonlar: "1 sa 30 dk" -> 90 dakika dönüşümü
const durationToMinutes = (durStr: string): number => {
  let totalMin = 0;
  const hourMatch = durStr.match(/(\d+)\s*sa/);
  const minMatch = durStr.match(/(\d+)\s*dk/);
  if (hourMatch) totalMin += parseInt(hourMatch[1]) * 60;
  if (minMatch) totalMin += parseInt(minMatch[1]);
  return totalMin || parseInt(durStr) || 0;
};

// 90 dakika -> "1 sa 30 dk" dönüşümü
const minutesToDuration = (totalMin: number): string => {
  if (totalMin <= 0) return "0 dk";
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours > 0 && mins > 0) return `${hours} sa ${mins} dk`;
  if (hours > 0) return `${hours} sa`;
  return `${mins} dk`;
};

// Rastgele renk üretici (Yeni eklenen uygulamalar için)
const getRandomColor = () => {
  const colors = [
    "#f59f00",
    "#37b24d",
    "#1c7ed6",
    "#7048e8",
    "#ae3ec9",
    "#f03e3e",
    "#1098ad",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export default function ScreenTimeModal({
  isVisible,
  onClose,
  usageData,
  totalTime,
}: ScreenTimeModalProps) {
  const [newAppName, setNewAppName] = useState("");
  const [newAppMinutes, setNewAppMinutes] = useState("");
  const [newAppIcon, setNewAppIcon] = useState("📱");

  const userId = auth.currentUser?.uid || "test_user_123";
  const todayStr = new Date().toISOString().split("T")[0];
  const docRef = doc(db, "users", userId, "screentime_logs", todayStr);

  // TÜM YAPILAN DEĞİŞİKLİKLERİ FİREBASE'E BASAN MERKEZİ FONKSİYON
  const updateFirestoreData = async (updatedList: AppUsageItem[]) => {
    // 1. Toplam dakikayı hesapla
    const totalMin = updatedList.reduce(
      (sum, app) => sum + (app.minutes || durationToMinutes(app.duration)),
      0,
    );

    // 2. Yüzdelikleri yeniden dağıt
    const finalData = updatedList.map((app) => {
      const appMin = app.minutes || durationToMinutes(app.duration);
      return {
        ...app,
        minutes: appMin,
        duration: minutesToDuration(appMin),
        percentage: totalMin > 0 ? Math.round((appMin / totalMin) * 100) : 0,
      };
    });

    // 3. En çok kullanılan uygulamanın ikonunu bul
    let topIcon = "📱";
    if (finalData.length > 0) {
      const topApp = finalData.reduce((prev, current) =>
        (prev.minutes || 0) > (current.minutes || 0) ? prev : current,
      );
      topIcon = topApp.icon;
    }

    try {
      await setDoc(
        docRef,
        {
          totalTime: minutesToDuration(totalMin),
          topAppIcon: topIcon,
          usageData: finalData,
        },
        { merge: true },
      );
    } catch (error) {
      console.error("Ekran süresi güncellenirken hata:", error);
    }
  };

  // SÜRE ARTIRMA / AZALTMA (Butonlar İçin)
  const handleAdjustMinutes = (appName: string, amount: number) => {
    const updated = usageData
      .map((app) => {
        if (app.name === appName) {
          const currentMin = app.minutes || durationToMinutes(app.duration);
          const newMin = Math.max(0, currentMin + amount);
          return {
            ...app,
            minutes: newMin,
            duration: minutesToDuration(newMin),
          };
        }
        return app;
      })
      .filter((app) => (app.minutes || 0) > 0); // Süresi 0'a düşen uygulamayı listeden siler

    updateFirestoreData(updated);
  };

  // YENİ UYGULAMA EKLEME
  const handleAddNewApp = () => {
    if (!newAppName.trim() || !newAppMinutes) {
      Alert.alert("Hata", "Lütfen uygulama adı ve süresini doldur bebiş!");
      return;
    }

    const minutes = parseInt(newAppMinutes);
    if (isNaN(minutes) || minutes <= 0) {
      Alert.alert("Hata", "Lütfen geçerli bir dakika gir!");
      return;
    }

    const newApp: AppUsageItem = {
      name: newAppName.trim(),
      duration: minutesToDuration(minutes),
      minutes: minutes,
      percentage: 0, // Yukarıdaki fonksiyon otomatik hesaplayacak
      color: getRandomColor(),
      icon: newAppIcon,
    };

    const updated = [...usageData, newApp];
    updateFirestoreData(updated);

    // Formu temizle
    setNewAppName("");
    setNewAppMinutes("");
    setNewAppIcon("📱");
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.modalTitle}>Ekran Süresi Detayları</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.totalTimeBanner}>
            Bugünkü Toplam: {totalTime}
          </Text>

          <ScrollView
            style={styles.scrollArea}
            showsVerticalScrollIndicator={false}
          >
            {/* Mevcut Uygulama Listesi ve Düzenleme Butonları */}
            <Text style={styles.sectionTitle}>Uygulama Dağılımı</Text>
            {usageData.length === 0 ? (
              <Text style={styles.emptyText}>Henüz kayıtlı uygulama yok.</Text>
            ) : (
              usageData.map((item, index) => (
                <View key={index} style={styles.appRow}>
                  <Text style={styles.appIcon}>{item.icon}</Text>
                  <View style={styles.appInfo}>
                    <Text style={styles.appName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.appDuration}>
                      {item.duration} (%{item.percentage})
                    </Text>
                  </View>

                  {/* Hızlı Süre Düzenleme Butonları */}
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.adjustBtn, { backgroundColor: "#fee2e2" }]}
                      onPress={() => handleAdjustMinutes(item.name, -15)}
                    >
                      <Text
                        style={[styles.adjustBtnText, { color: "#ef4444" }]}
                      >
                        -15d
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.adjustBtn, { backgroundColor: "#dcfce7" }]}
                      onPress={() => handleAdjustMinutes(item.name, 15)}
                    >
                      <Text
                        style={[styles.adjustBtnText, { color: "#22c55e" }]}
                      >
                        +15d
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}

            <View style={styles.divider} />

            {/* Yeni Uygulama Ekleme Formu */}
            <Text style={styles.sectionTitle}>
              ➕ Yeni Uygulama Süresi Ekle
            </Text>

            <View style={styles.formRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                placeholder="Uygulama Adı (örn: WhatsApp)"
                value={newAppName}
                onChangeText={setNewAppName}
              />
              <TextInput
                style={[styles.input, { width: 45, textAlign: "center" }]}
                placeholder="Emoji"
                value={newAppIcon}
                onChangeText={setNewAppIcon}
                maxLength={2}
              />
            </View>

            <View style={styles.formRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Kaç dakika harcandı? (örn: 45)"
                value={newAppMinutes}
                onChangeText={setNewAppMinutes}
                keyboardType="numeric"
              />
              <TouchableOpacity
                style={styles.addSubmitBtn}
                onPress={handleAddNewApp}
              >
                <Text style={styles.addSubmitBtnText}>Ekle</Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "85%",
    minHeight: "60%",
    padding: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#212529" },
  closeButton: {
    backgroundColor: "#f1f3f5",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: { fontSize: 14, fontWeight: "bold", color: "#495057" },
  totalTimeBanner: {
    fontSize: 16,
    fontWeight: "700",
    color: "#8e24aa",
    backgroundColor: "#f3e5f5",
    padding: 12,
    borderRadius: 12,
    textAlign: "center",
    marginBottom: 20,
  },
  scrollArea: { flexGrow: 0 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#495057",
    marginBottom: 12,
  },
  emptyText: {
    color: "#adb5bd",
    textAlign: "center",
    marginVertical: 10,
    fontSize: 13,
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 14,
    marginBottom: 8,
  },
  appIcon: { fontSize: 24, marginRight: 12 },
  appInfo: { flex: 1 },
  appName: { fontSize: 14, fontWeight: "600", color: "#212529" },
  appDuration: { fontSize: 12, color: "#868e96", marginTop: 2 },
  actionButtons: { flexDirection: "row", alignItems: "center" },
  adjustBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginLeft: 6,
  },
  adjustBtnText: { fontSize: 11, fontWeight: "bold" },
  divider: { height: 1, backgroundColor: "#e9ecef", marginVertical: 20 },
  formRow: { flexDirection: "row", marginBottom: 10, alignItems: "center" },
  input: {
    backgroundColor: "#f1f3f5",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    fontSize: 13,
    color: "#212529",
  },
  addSubmitBtn: {
    backgroundColor: "#8e24aa",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginLeft: 8,
  },
  addSubmitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
});
