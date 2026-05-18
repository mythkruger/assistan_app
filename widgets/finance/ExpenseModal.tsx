// widgets/finance/ExpenseModal.tsx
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

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

interface ExpenseModalProps {
  isVisible: boolean;
  onClose: () => void;
  expenses: ExpenseItem[];
  monthlyBudget: number;
  onAddExpense: (title: string, amount: number, category: string) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateBudget: (newBudget: number) => void;
}

export default function ExpenseModal({
  isVisible,
  onClose,
  expenses,
  monthlyBudget,
  onAddExpense,
  onDeleteExpense,
  onUpdateBudget,
}: ExpenseModalProps) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Diğer");
  const [budgetInput, setBudgetInput] = useState(monthlyBudget.toString());

  const categories = ["Yemek", "Market", "Ulaşım", "Eğlence", "Diğer"];

  const handleAdd = () => {
    const parsedAmount = parseFloat(amount);
    if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert(
        "Hata",
        "Lütfen geçerli bir harcama adı ve miktarı gir bebiş!",
      );
      return;
    }
    onAddExpense(title.trim(), parsedAmount, category);
    setTitle("");
    setAmount("");
  };

  const handleBudgetUpdate = () => {
    const parsedBudget = parseFloat(budgetInput);
    if (isNaN(parsedBudget) || parsedBudget <= 0) {
      Alert.alert("Hata", "Geçerli bir bütçe limiti gir bence.");
      return;
    }
    onUpdateBudget(parsedBudget);
    Alert.alert("Başarılı", "Aylık bütçe limitin güncellendi!");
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
            <Text style={styles.modalTitle}>Finans Yönetimi</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Bütçe Ayarlama Alanı */}
            <Text style={styles.sectionTitle}>
              🎯 Aylık Bütçe Limitini Ayarla
            </Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Aylık Bütçe (örn: 15000)"
                keyboardType="numeric"
                value={budgetInput}
                onChangeText={setBudgetInput}
              />
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#2b8a3e" }]}
                onPress={handleBudgetUpdate}
              >
                <Text style={styles.btnText}>Güncelle</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            {/* Yeni Harcama Ekleme */}
            <Text style={styles.sectionTitle}>💸 Yeni Harcama Ekle</Text>
            <TextInput
              style={[styles.input, { marginBottom: 10 }]}
              placeholder="Harcama Açıklaması (örn: Filtre Kahve)"
              value={title}
              onChangeText={setTitle}
            />
            <View style={[styles.row, { marginBottom: 10 }]}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tutar (₺)"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
            </View>

            {/* Kategori Seçimi */}
            <View style={styles.categoryContainer}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryBadge,
                    category === cat && styles.categoryBadgeActive,
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      category === cat && styles.categoryTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.btn,
                { backgroundColor: "#e03131", marginTop: 10 },
              ]}
              onPress={handleAdd}
            >
              <Text style={styles.btnText}>Harcamayı Kaydet</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Harcama Listesi */}
            <Text style={styles.sectionTitle}>📜 Bu Ayki Harcamalar</Text>
            {expenses.length === 0 ? (
              <Text style={styles.emptyText}>
                Henüz harcama girilmemiş. Cüzdan rahat!
              </Text>
            ) : (
              expenses.map((item) => (
                <View key={item.id} style={styles.expenseRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.expenseTitle}>{item.title}</Text>
                    <Text style={styles.expenseSub}>
                      {item.category} • {item.date}
                    </Text>
                  </View>
                  <Text style={styles.expenseAmount}>-{item.amount} ₺</Text>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => onDeleteExpense(item.id)}
                  >
                    <Text style={styles.deleteBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}

            <View style={{ height: 30 }} />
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
    padding: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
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
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#495057",
    marginBottom: 10,
  },
  row: { flexDirection: "row", alignItems: "center" },
  input: {
    backgroundColor: "#f1f3f5",
    padding: 12,
    borderRadius: 12,
    fontSize: 14,
    color: "#212529",
  },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginLeft: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  divider: { height: 1, backgroundColor: "#e9ecef", marginVertical: 20 },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginVertical: 6,
  },
  categoryBadge: {
    backgroundColor: "#f1f3f5",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  categoryBadgeActive: { backgroundColor: "#ffe3e3" },
  categoryText: { fontSize: 12, color: "#495057", fontWeight: "500" },
  categoryTextActive: { color: "#e03131", fontWeight: "bold" },
  emptyText: {
    color: "#adb5bd",
    textAlign: "center",
    marginVertical: 15,
    fontSize: 13,
  },
  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 14,
    marginBottom: 8,
  },
  expenseTitle: { fontSize: 14, fontWeight: "600", color: "#212529" },
  expenseSub: { fontSize: 11, color: "#868e96", marginTop: 2 },
  expenseAmount: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#e03131",
    marginRight: 12,
  },
  deleteBtn: { padding: 4 },
  deleteBtnText: { fontSize: 16 },
});
