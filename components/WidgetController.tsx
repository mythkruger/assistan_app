// components/WidgetController.tsx
import React from "react";
import { StyleSheet, View } from "react-native";
import { ALL_WIDGETS } from "../widgetRegistry";

// TypeScript'e bu bileşenin dışarıdan mutlaka bir 'widgetId' (string) alması gerektiğini söylüyoruz
interface WidgetControllerProps {
  widgetId: string;
}

export default function WidgetController({ widgetId }: WidgetControllerProps) {
  // Havuzdan ilgili widget verisini çekiyoruz
  const widgetData = ALL_WIDGETS[widgetId];

  // [BİZİM IF KONTROLÜMÜZ]: Eğer havuzda böyle bir ID yoksa ekrana hiçbir şey basma (null dön)
  if (!widgetData) {
    return null;
  }

  // Dinamik olarak bileşeni bir değişkene atıyoruz (React kuralları gereği baş harfi büyük olmalı)
  const TargetWidget = widgetData.component;

  return (
    <View style={styles.widgetWrapper}>
      {/* Gerçek widget bileşeni burada ayağa kalkıyor */}
      <TargetWidget />
    </View>
  );
}

const styles = StyleSheet.create({
  widgetWrapper: {
    marginBottom: 16, // Kartların alt alta biniş boşluğu
  },
});
