// widgets/finance/ExpenseWidget.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ExpenseModal, { ExpenseItem } from "./ExpenseModal";

// 1. ADIM: Dinamik renk fonksiyonunu içeri aktarıyoruz
import { getRandomCardColor } from "../../constants/Colors";

// Firebase bağlantıları
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function ExpenseWidget() {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(10000); // Varsayılan bütçe

  // 2. ADIM: Kart ilk render olduğunda paletten rastgele bir rengi hafızaya alıyoruz
  const [cardBgColor] = useState<string>(getRandomCardColor());

  const userId = auth.currentUser?.uid || "test_user_123";

  // Aylık kırılım için YYYY-MM formatında döküman ismi alıyoruz
  const getCurrentMonthString = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  };

  const monthStr = getCurrentMonthString();
  const docRef = doc(db, "users", userId, "expense_logs", monthStr);

  // 1. VERİLERİ FİRESTORE'DAN CANLI DİNLEME
  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data()) {
          const data = docSnap.data();
          setExpenses(data.items || []);
          setMonthlyBudget(data.budget || 10000);
        } else {
          // Eğer bu ay henüz hiç veri yoksa taslak oluşturalım
          setDoc(docRef, { items: [], budget: 10000 }, { merge: true });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Finans verisi çekilirken hata:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId, monthStr]);

  // 2. YENİ HARCAMA EKLEME
  const handleAddExpense = async (
    title: string,
    amount: number,
    category: string,
  ) => {
    const today = new Date();
    const dateStr = `${String(today.getDate()).padStart(2, "0")}.${String(today.getMonth() + 1).padStart(2, "0")}`;

    const newExpense: ExpenseItem = {
      id: Date.now().toString(),
      title,
      amount,
      category,
      date: dateStr,
    };

    const updatedExpenses = [newExpense, ...expenses];
    try {
      await setDoc(docRef, { items: updatedExpenses }, { merge: true });
    } catch (error) {
      console.error("Harcama kaydedilirken hata:", error);
    }
  };

  // 3. HARCAMA SİLME
  const handleDeleteExpense = async (id: string) => {
    const updatedExpenses = expenses.filter((item) => item.id !== id);
    try {
      await setDoc(docRef, { items: updatedExpenses }, { merge: true });
    } catch (error) {
      console.error("Harcama silinirken hata:", error);
    }
  };

  // 4. BÜTÇE GÜNCELLEME
  const handleUpdateBudget = async (newBudget: number) => {
    try {
      await setDoc(docRef, { budget: newBudget }, { merge: true });
    } catch (error) {
      console.error("Bütçe güncellenirken hata:", error);
    }
  };

  // Hesaplamalar
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const percentage =
    monthlyBudget > 0
      ? Math.min(Math.round((totalSpent / monthlyBudget) * 100), 100)
      : 0;

  // Eğer bütçenin %85'i aşıldıysa bar kırmızıya dönsün, yoksa standart cüzdan rengi (turuncu/kahve)
  const barColor = percentage >= 85 ? "#e03131" : "#f59f00";
  const badgeBg = percentage >= 85 ? "#fff5f5" : "#fff9db";
  const badgeText = percentage >= 85 ? "#e03131" : "#f08c00";

  if (loading) {
    return (
      <View
        style={[
          styles.card,
          {
            justifyContent: "center",
            alignItems: "center",
            height: 100,
            backgroundColor: cardBgColor,
          },
        ]}
      >
        <ActivityIndicator size="small" color="#f59f00" />
      </View>
    );
  }

  return (
    <View>
      <TouchableOpacity
        // 3. ADIM: Hafızadaki rengimizi (cardBgColor) inline style olarak karta basıyoruz
        style={[styles.card, { backgroundColor: cardBgColor }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <View style={styles.mainRow}>
          <Text style={styles.cardEmoji}>💳</Text>
          <View style={styles.infoColumn}>
            <Text style={styles.cardTitle}>Aylık Harcama Durumu</Text>
            <Text style={styles.cardBody}>
              {totalSpent} ₺ /{" "}
              <Text style={styles.budgetText}>{monthlyBudget} ₺</Text>
            </Text>
          </View>
          <View style={[styles.percentBadge, { backgroundColor: badgeBg }]}>
            <Text style={[styles.percentText, { color: badgeText }]}>
              %{percentage}
            </Text>
          </View>
        </View>

        {/* Arka plan rengine uyum sağlaması için progress bar zeminini hafif koyulaştırdık */}
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBar,
              { width: `${percentage}%`, backgroundColor: barColor },
            ]}
          />
        </View>
      </TouchableOpacity>

      <ExpenseModal
        isVisible={modalVisible}
        onClose={() => setModalVisible(false)}
        expenses={expenses}
        monthlyBudget={monthlyBudget}
        onAddExpense={handleAddExpense}
        onDeleteExpense={handleDeleteExpense}
        onUpdateBudget={handleUpdateBudget}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // Sürpriz renkler geleceği için sabit arka planı, border'ı ve eski gri kenarlıkları uçurduk!
    padding: 18,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, // Pastel renklerin altında gölge kendini göstersin
    shadowRadius: 10,
    elevation: 3,
    marginTop: 12,
  },
  mainRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  cardEmoji: { fontSize: 36, marginRight: 14 },
  infoColumn: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#1c1e21" }, // Kontrast için bir tık koyulaştı
  cardBody: { fontSize: 14, color: "#2d3135", marginTop: 2, fontWeight: "700" }, // Kontrast artırıldı
  budgetText: { color: "#495057", fontWeight: "600" }, // Pastel zeminde gri kaybolmasın diye belirginleştirildi
  percentBadge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12 },
  percentText: { fontSize: 13, fontWeight: "bold" },
  progressContainer: {
    width: "100%",
    height: 8,
    backgroundColor: "rgba(0,0,0,0.06)", // Beyaz zemin yerine her pastel renge uyum sağlayan %6 transparan siyah zemin
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: { height: "100%", borderRadius: 4 },
});
