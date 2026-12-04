import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Divider,
  IconButton,
  Text,
} from "react-native-paper";

import { getSalesByClientId } from "../database/saleRepository";
import { palette } from "../theme/theme";
import type { ClientSummary, Sale } from "../types/models";
import { money } from "../utils/format";

type Props = {
  visible: boolean;
  client: ClientSummary | null;
  accentColor?: string;
  onClose: () => void;
};

export function ClientSalesModal({
  visible,
  client,
  accentColor = palette.primary,
  onClose,
}: Props) {
  const [state, setState] = useState<{
    clientId: number | null;
    sales: Sale[];
    error: string | null;
  }>({
    clientId: null,
    sales: [],
    error: null,
  });

  useEffect(() => {
    if (!visible || !client) {
      return;
    }

    let active = true;
    const targetClientId = client.id;

    getSalesByClientId(targetClientId)
      .then((data) => {
        if (active) {
          setState({
            clientId: targetClientId,
            sales: data,
            error: null,
          });
        }
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setState({
            clientId: targetClientId,
            sales: [],
            error: "Satış məlumatlarını yükləmək olmadı.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [visible, client]);

  const isCurrentClient = client !== null && state.clientId === client.id;
  const loading = visible && client !== null && !isCurrentClient;
  const sales = isCurrentClient ? state.sales : [];
  const error = isCurrentClient ? state.error : null;

  const totalAmount =
    sales.length > 0
      ? sales.reduce((sum, item) => sum + item.amount, 0)
      : (client?.totalSales ?? 0);

  const salesCount = sales.length > 0 ? sales.length : (client?.salesCount ?? 0);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

          <View style={styles.body}>
            <View style={styles.header}>
              <View style={styles.headerTitleGroup}>
                <Text variant="headlineSmall" style={styles.name} numberOfLines={2}>
                  {client?.name ?? ""}
                </Text>
              </View>

              <IconButton
                icon="close"
                size={22}
                onPress={onClose}
                style={styles.closeIcon}
                accessibilityLabel="Bağla"
              />
            </View>

            {client && (
              <View style={styles.clientInfo}>
                <Text style={styles.detail}>Telefon: {client.phone}</Text>
                <Text style={styles.detail}>Email: {client.email}</Text>

                <View style={styles.summaryBadge}>
                  <Text style={styles.summaryText}>
                    {salesCount} satış · {money(totalAmount)}
                  </Text>
                </View>
              </View>
            )}

            <Divider style={styles.divider} />

            <Text variant="titleMedium" style={styles.sectionTitle}>
              Satış tarixçəsi
            </Text>

            <ScrollView
              style={styles.salesScroll}
              contentContainerStyle={styles.salesScrollContent}
              showsVerticalScrollIndicator
            >
              {loading ? (
                <ActivityIndicator style={styles.loader} />
              ) : error ? (
                <Text style={styles.empty}>{error}</Text>
              ) : sales.length === 0 ? (
                <Text style={styles.empty}>Bu müştəri üçün satış yoxdur.</Text>
              ) : (
                sales.map((sale) => (
                  <View key={sale.id} style={styles.saleRow}>
                    <Text style={styles.saleAmount}>{money(sale.amount)}</Text>
                    <Text style={styles.saleDate}>{sale.date}</Text>
                  </View>
                ))
              )}
            </ScrollView>

            <Button
              mode="contained"
              onPress={onClose}
              style={styles.closeButton}
            >
              Bağla
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },

  sheet: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "82%",
    backgroundColor: palette.surface,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 6,
  },

  accentBar: {
    height: 6,
    width: "100%",
  },

  body: {
    padding: 18,
    flexShrink: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  headerTitleGroup: {
    flex: 1,
    paddingRight: 8,
  },

  name: {
    fontWeight: "700",
    color: palette.navy,
  },

  closeIcon: {
    margin: -6,
  },

  clientInfo: {
    marginTop: 8,
  },

  detail: {
    marginTop: 6,
    color: palette.muted,
    fontSize: 14,
  },

  summaryBadge: {
    marginTop: 12,
    backgroundColor: palette.background,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },

  summaryText: {
    color: palette.success,
    fontWeight: "700",
    fontSize: 14,
  },

  divider: {
    marginVertical: 14,
  },

  sectionTitle: {
    fontWeight: "700",
    color: palette.navy,
    marginBottom: 10,
  },

  salesScroll: {
    maxHeight: 260,
  },

  salesScrollContent: {
    gap: 8,
    paddingBottom: 4,
  },

  loader: {
    marginVertical: 24,
  },

  empty: {
    color: palette.muted,
    textAlign: "center",
    paddingVertical: 20,
  },

  saleRow: {
    backgroundColor: palette.background,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  saleAmount: {
    color: palette.navy,
    fontWeight: "700",
    fontSize: 14,
  },

  saleDate: {
    color: palette.muted,
    fontSize: 13,
  },

  closeButton: {
    marginTop: 16,
    borderRadius: 12,
  },
});
