// app/_layout.tsx
import { Slot, useRouter, useSegments } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { auth } from "../firebaseConfig";

export default function RootLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)"; // 🌟 YENİ: Tabs içinde miyiz kontrolü

    if (!isLoggedIn && !inAuthGroup) {
      // Giriş yapmadıysa ve auth sayfalarında değilse login'e zorla
      router.replace("/(auth)/login");
    } else if (isLoggedIn && inAuthGroup) {
      // Giriş yaptıysa ve hala login sayfalarındaysa sekmelere uçur
      router.replace("/(tabs)");
    } else if (isLoggedIn && !inTabsGroup && !inAuthGroup) {
      // 🌟 YENİ: Giriş yaptıysa ve uygulama yeni açıldığı için boşluktaysa direkt sekmelere yönlendir
      router.replace("/(tabs)");
    }
  }, [isLoggedIn, segments, isLoading]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f8f9fa",
        }}
      >
        <ActivityIndicator size="large" color="#007aff" />
      </View>
    );
  }

  return <Slot />;
}
