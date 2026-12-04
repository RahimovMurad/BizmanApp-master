import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Button, Text, TextInput } from "react-native-paper";

import { getClientById } from "../../../../database/clientRepository";
import { createSale } from "../../../../database/saleRepository";
import { palette } from "../../../../theme/theme";
import type { Client } from "../../../../types/models";
import { isIsoDate, localToday } from "../../../../utils/format";

export default function AddSalePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clientId = Number(id);
  const validClientId = Number.isInteger(clientId) && clientId > 0;

  const [clientState, setClientState] = useState<{
    loadedId: number | null;
    client: Client | null;
  }>({
    loadedId: null,
    client: null,
  });

  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(localToday);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!validClientId) {
      return;
    }

    let active = true;

    getClientById(clientId)
      .then((data) => {
        if (active) {
          setClientState({ loadedId: clientId, client: data });
        }
      })
      .catch((error) => {
        console.error(error);
        if (active) {
          setClientState({ loadedId: clientId, client: null });
          Alert.alert("Xəta", "Müştəri məlumatı yüklənmədi.");
        }
      });

    return () => {
      active = false;
    };
  }, [clientId, validClientId]);

  const loading = validClientId && clientState.loadedId !== clientId;
  const client =
    validClientId && clientState.loadedId === clientId
      ? clientState.client
      : null;

  const handleSave = async () => {
    const normalizedAmount = amount.trim().replace(",", ".");
    const parsedAmount = Number(normalizedAmount);
    const trimmedDate = date.trim();

    if (!normalizedAmount || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      Alert.alert("Yanlış məbləğ", "Müsbət satış məbləği daxil edin.");
      return;
    }

    if (!isIsoDate(trimmedDate)) {
      Alert.alert(
        "Yanlış tarix",
        "Tarixi YYYY-MM-DD formatında daxil edin (məs: 2026-11-29).",
      );
      return;
    }

    if (!client || saving) return;

    setSaving(true);

    try {
      await createSale(client.id, parsedAmount, trimmedDate);
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert("Xəta", "Satışı yadda saxlamaq mümkün olmadı.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!client) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Müştəri tapılmadı.</Text>
        <Button mode="outlined" onPress={() => router.back()}>
          Geri qayıt
        </Button>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text variant="titleLarge" style={styles.title}>
            Yeni satış
          </Text>

          <Text style={styles.clientLabel}>Müştəri: {client.name}</Text>

          <TextInput
            label="Məbləğ (AZN)"
            mode="outlined"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="Məs: 250.50"
            style={styles.field}
          />

          <TextInput
            label="Tarix (YYYY-MM-DD)"
            mode="outlined"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
            style={styles.field}
          />

          <Button
            mode="contained"
            icon="check"
            loading={saving}
            disabled={saving}
            onPress={handleSave}
            style={styles.saveButton}
          >
            Satışı yadda saxla
          </Button>

          <Button
            mode="text"
            disabled={saving}
            onPress={() => router.back()}
            style={styles.cancelButton}
          >
            Ləğv et
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: palette.background,
  },

  content: {
    padding: 16,
    paddingBottom: 38,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
    backgroundColor: palette.background,
  },

  emptyText: {
    color: palette.muted,
  },

  card: {
    backgroundColor: palette.surface,
    borderRadius: 18,
    padding: 18,
  },

  title: {
    fontWeight: "700",
    color: palette.navy,
  },

  clientLabel: {
    color: palette.muted,
    marginTop: 6,
    marginBottom: 16,
  },

  field: {
    backgroundColor: palette.surface,
    marginBottom: 12,
  },

  saveButton: {
    marginTop: 6,
    borderRadius: 12,
  },

  cancelButton: {
    marginTop: 6,
  },
});
