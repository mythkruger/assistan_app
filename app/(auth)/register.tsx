// app/(auth)/register.tsx
import AsyncStorage from "@react-native-async-storage/async-storage"; // Hafıza için import

import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import {
    Alert,
    Button,
    ImageBackground,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth } from "../../firebaseConfig";

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleRegister = async () => {
    if (email === "" || password === "") {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    try {
      // 1. Canlı Firebase kayıt fonksiyonu
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // 2. [3. ADIM]: Kayıt başarılı olunca otomatik giriş için ID'yi hafızaya yazıyoruz
      await AsyncStorage.setItem("user_token", userCredential.user.uid);

      Alert.alert("Başarılı", "Hesabınız oluşturuldu!");
    } catch (error: any) {
      Alert.alert(
        "Kayıt Hatası",
        "Bu e-posta zaten kullanımda olabilir veya şifre çok kısa.",
      );
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/catsbg.jpg")}
      resizeMode="cover"
      style={{ flex: 1, justifyContent: "center" }}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Yeni Hesap Oluştur</Text>

        <TextInput
          style={styles.input}
          placeholder="E-posta adresi"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Şifre"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Button title="Kayıt Ol" onPress={handleRegister} color="#2e7d32" />

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.linkText}>Zaten hesabın var mı? Giriş Yap</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    borderWidth: 3,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  linkText: { color: "#2e7d32", marginTop: 16, textAlign: "center" },
});
