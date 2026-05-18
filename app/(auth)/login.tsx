// app/(auth)/login.tsx
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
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

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    if (email === "" || password === "") {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    try {
      // Firebase giriş fonksiyonu
      await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      // Başarılı girişte _layout.tsx bizi otomatik yönlendirecek, 
      // ama yine de manuel yönlendirme yapabiliriz.
      router.replace("/(tabs)");
      console.log("Giriş başarılı:", email);
    } catch (error: any) {
      Alert.alert("Giriş Hatası", "E-posta veya şifre hatalı.");
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/catsbg.jpg")}
      resizeMode="cover"
      style={{ flex: 1, justifyContent: "center" }}
    >
      <View style={styles.container}>
        <Text style={styles.title}>MERHABAAAA</Text>
        <TextInput
          style={styles.input}
          placeholder="E-posta adresi"
          placeholderTextColor="#ccc"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Şifre"
          placeholderTextColor="#ccc"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Button title="Giriş Yap" onPress={handleLogin} color="#1565c0" />

        <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
          <Text style={styles.linkText}>
            Hesabın yok mu? Yeni kayıt oluştur
          </Text>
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
  linkText: { color: "#1565c0", marginTop: 16, textAlign: "center" },
});
