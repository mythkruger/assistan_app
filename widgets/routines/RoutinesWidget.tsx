// widgets/routines/RoutinesWidget.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import RoutinesModal, { RoutineItem } from "./RoutinesModal";

// Firebase gereksinimleri
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function RoutinesWidget() {
  const [modalVisible, setModalVisible] = useState(false);
  const [routines, setRoutines] = useState<RoutineItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Günlük takipleri ayırmak için bugünün tarihini alıyoruz
  const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const userId = auth.currentUser?.uid || "test_user_123";
  const todayStr = getTodayDateString();

  // Firestore Yolumuz: users / [userId] / routine_logs / [YYYY-MM-DD]
  const docRef = doc(db, "users", userId, "routine_logs", todayStr);

  // 1. VERİLERİ BULUTTAN CANLI DİNLEME (Realtime Listener)
  useEffect(() => {
    setLoading(true);

    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data().items) {
          setRoutines(docSnap.data().items);
        } else {
          // Eğer bugün veri tabanında henüz hiç rutin kaydı yoksa, varsayılan bir başlangıç listesi verelim
          const defaultRoutines: RoutineItem[] = [
            { id: "1", text: "Sabah Vitaminleri", completed: false },
            { id: "2", text: "30 Dk Yürüyüş", completed: false },
            { id: "3", text: "Su Hedefini Tamamla", completed: false },
          ];
          setRoutines(defaultRoutines);

          // Bu varsayılan listeyi hemen Firestore'a da yazalım ki bulutta da başlasın
          setDoc(docRef, { items: defaultRoutines }, { merge: true });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Rutin verileri çekilirken hata:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId, todayStr]);

  // 2. RUTİN DURUMUNU DEĞİŞTİRME (Check / Uncheck)
  const handleToggleRoutine = async (id: string) => {
    const updatedRoutines = routines.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item,
    );

    try {
      // Buluttaki listeyi tamamen güncel haliyle eziyoruz
      await setDoc(docRef, { items: updatedRoutines }, { merge: true });
    } catch (error) {
      console.error("Rutin durumu güncellenirken hata:", error);
    }
  };

  // 3. YENİ RUTİN EKLEME
  const handleAddRoutine = async (text: string) => {
    const newRoutine: RoutineItem = {
      id: Date.now().toString(),
      text,
      completed: false,
    };
    const updatedRoutines = [...routines, newRoutine];

    try {
      await setDoc(docRef, { items: updatedRoutines }, { merge: true });
    } catch (error) {
      console.error("Yeni rutin eklenirken hata:", error);
    }
  };

  // Hesaplamalar
  const totalRoutines = routines.length;
  const completedCount = routines.filter((r) => r.completed).length;
  const percentage =
    totalRoutines > 0 ? Math.round((completedCount / totalRoutines) * 100) : 0;

  if (loading) {
    return (
      <View
        style={[
          styles.card,
          { justifyContent: "center", alignItems: "center", height: 100 },
        ]}
      >
        <ActivityIndicator size="small" color="#40c057" />
        <Text style={{ marginTop: 8, color: "#666", fontSize: 12 }}>
          Rutinler yükleniyor...
        </Text>
      </View>
    );
  }

  return (
    <View>
      <TouchableOpacity
        style={styles.card}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <View style={styles.mainRow}>
          <Text style={styles.cardEmoji}>✅</Text>
          <View style={styles.infoColumn}>
            <Text style={styles.cardTitle}>Rutinlerim</Text>
            <Text style={styles.cardBody}>
              {totalRoutines === 0
                ? "Henüz rutin eklenmedi"
                : `Tamamlanan: ${completedCount} / ${totalRoutines}`}
            </Text>
          </View>
          {totalRoutines > 0 && (
            <View style={styles.percentBadge}>
              <Text style={styles.percentText}>%{percentage}</Text>
            </View>
          )}
        </View>

        {totalRoutines > 0 && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${percentage}%` }]} />
          </View>
        )}
      </TouchableOpacity>

      <RoutinesModal
        isVisible={modalVisible}
        onClose={() => setModalVisible(false)}
        routines={routines}
        onToggleRoutine={handleToggleRoutine}
        onAddRoutine={handleAddRoutine}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  mainRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  cardEmoji: { fontSize: 36, marginRight: 14 },
  infoColumn: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#212529" },
  cardBody: { fontSize: 14, color: "#495057", marginTop: 2, fontWeight: "600" },
  percentBadge: {
    backgroundColor: "#ebfbee",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  percentText: { fontSize: 13, fontWeight: "bold", color: "#2b8a3e" },
  progressContainer: {
    width: "100%",
    height: 8,
    backgroundColor: "#f1f3f5",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: { height: "100%", backgroundColor: "#40c057", borderRadius: 4 },
});
