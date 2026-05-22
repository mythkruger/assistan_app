// widgets/water/WaterModal.tsx
import * as Notifications from "expo-notifications";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Bildirimlerin ön planda nasıl görüneceğini ayarlıyoruz
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface WaterModalProps {
  isVisible: boolean;
  onClose: () => void;
  currentAmount: number;
  targetAmount: number;
  onAddWater: (amount: number) => void;
  onResultReset: () => void;
  onUpdateTarget: (newTarget: number) => void; // Hedef güncelleme fonksiyonu ana bileşenden gelecek
}

export default function WaterModal({
  isVisible,
  onClose,
  currentAmount,
  targetAmount,
  onAddWater,
  onResultReset,
  onUpdateTarget,
}: WaterModalProps) {
  const [customAmount, setCustomAmount] = useState("");
  const [customTarget, setCustomTarget] = useState(targetAmount.toString());
  const [isReminderActive, setIsReminderActive] = useState(false);

  // AKILLI GÜNDÜZ BİLDİRİMLERİNİ AYARLAMA FONKSİYONU
  const setupWaterReminders = async (turnOn: boolean) => {
    if (!turnOn) {
      // Hatırlatıcı kapatıldıysa tüm planlanmış bildirimleri iptal et
      await Notifications.cancelAllScheduledNotificationsAsync();
      setIsReminderActive(false);
      Alert.alert("Hatırlatıcı", "Su hatırlatıcıları kapatıldı bebiş.");
      return;
    }

    // 1. Bildirim İzni İste
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      Alert.alert(
        "Hata",
        "Bildirim izni vermediğin için hatırlatıcıyı açamıyorum.",
      );
      setIsReminderActive(false);
      return;
    }

    // 2. Mevcut eski bildirimleri temizle
    await Notifications.cancelAllScheduledNotificationsAsync();

    // 3. Geceleri Hariç Tutacak Şekilde Bildirimleri Planla
    // Sabah 09:00 ile Akşam 21:00 arası her 2 saatte bir (Tekrarlı gün ayarı)
    const daytimeHours = [9, 11, 13, 15, 17, 19, 21];

    try {
      for (const hour of daytimeHours) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "Su Zamanı! 💧",
            body: "Su içmeyi unuttun dimi yine, hadi biraz içelim! 🥤",
            sound: true,
          },
          trigger: {
            hour: hour,
            minute: 0,
            repeats: true, // Her gün bu saatte tekrarlar
          } as any,
        });
      }

      setIsReminderActive(true);
      Alert.alert(
        "Harika! 🎉",
        "Geceler hariç, gündüz vakti her 2 saatte bir su hatırlatıcın ayarlandı.",
      );
    } catch (error) {
      console.error("Bildirim planlanırken hata oluştu:", error);
    }
  };

  const handleTargetSubmit = () => {
    const val = parseInt(customTarget);
    if (isNaN(val) || val < 500 || val > 10000) {
      Alert.alert(
        "Hata",
        "Lütfen 500 ml ile 10.000 ml arasında geçerli bir hedef gir bebiş!",
      );
      return;
    }
    onUpdateTarget(val);
    Alert.alert(
      "Başarılı",
      `Yeni günlük su hedefin ${val} ml olarak güncellendi!`,
    );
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
            <Text style={styles.modalTitle}>Su Tüketimini Yönet</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Mevcut Durum */}
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              Bugün İçilen:{" "}
              <Text style={{ fontWeight: "bold", color: "#339af0" }}>
                {currentAmount} ml
              </Text>
            </Text>
            <Text style={styles.statusText}>Hedef: {targetAmount} ml</Text>
          </View>

          {/* Hızlı Ekleme Butonları */}
          <Text style={styles.sectionTitle}>Hızlı Su Ekle</Text>
          <View style={styles.quickButtonsRow}>
            {[250, 330, 500].map((amount) => (
              <TouchableOpacity
                key={amount}
                style={styles.quickBtn}
                onPress={() => onAddWater(amount)}
              >
                <Text style={styles.quickBtnText}>+{amount} ml</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Özel Miktar Ekleme */}
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Özel miktar gir (örn: 400)"
              keyboardType="numeric"
              value={customAmount}
              onChangeText={setCustomAmount}
            />
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                if (customAmount) {
                  onAddWater(parseInt(customAmount));
                  setCustomAmount("");
                }
              }}
            >
              <Text style={styles.actionBtnText}>Ekle</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* YENİ: DİNAMİK HEDEF AYARLAMA ALANI */}
          <Text style={styles.sectionTitle}>🎯 Günlük Hedefi Güncelle</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Yeni hedef gir (örn: 3000)"
              keyboardType="numeric"
              value={customTarget}
              onChangeText={setCustomTarget}
            />
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: "#2b8a3e" }]}
              onPress={handleTargetSubmit}
            >
              <Text style={styles.actionBtnText}>Güncelle</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* YENİ: AKILLI HATIRLATICI BİLDİRİMİ BUTONU */}
          <View style={styles.reminderRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.reminderTitle}>
                💧 Akıllı Su Hatırlatıcısı
              </Text>
              <Text style={styles.reminderSubtitle}>
                Geceler hariç, gündüz saatlerinde (09:00 - 21:00) her 2 saatte
                bir bildirim gönderir.
              </Text>
            </View>
            <Switch
              trackColor={{ false: "#767577", true: "#a5d8ff" }}
              thumbColor={isReminderActive ? "#339af0" : "#f4f3f4"}
              onValueChange={(value) => setupWaterReminders(value)}
              value={isReminderActive}
            />
          </View>

          {/* Sıfırlama Butonu */}
          <TouchableOpacity style={styles.resetBtn} onPress={onResultReset}>
            <Text style={styles.resetBtnText}>Bugünü Sıfırla</Text>
          </TouchableOpacity>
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
    padding: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#212529" },
  closeButton: {
    backgroundColor: "#f1f3f5",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: { fontSize: 14, fontWeight: "bold", color: "#495057" },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#e7f5ff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 20,
  },
  statusText: { fontSize: 14, color: "#1c7ed6", fontWeight: "500" },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#495057",
    marginBottom: 10,
  },
  quickButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  quickBtn: {
    backgroundColor: "#f1f3f5",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    flex: 1,
    alignItems: "center",
    marginHorizontal: 4,
  },
  quickBtnText: { fontSize: 13, fontWeight: "600", color: "#495057" },
  inputRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  input: {
    backgroundColor: "#f1f3f5",
    padding: 12,
    borderRadius: 12,
    fontSize: 14,
    color: "#212529",
  },
  actionBtn: {
    backgroundColor: "#339af0",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginLeft: 10,
  },
  actionBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  divider: { height: 1, backgroundColor: "#e9ecef", marginVertical: 16 },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8f9fa",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
  },
  reminderTitle: { fontSize: 14, fontWeight: "bold", color: "#212529" },
  reminderSubtitle: { fontSize: 11, color: "#868e96", marginTop: 4 },
  resetBtn: { marginTop: 10, padding: 14, alignItems: "center" },
  resetBtnText: { color: "#fa5252", fontWeight: "bold", fontSize: 14 },
});
