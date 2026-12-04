import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import Svg, { Circle, G, Path, Text as SvgText } from "react-native-svg";

import { palette } from "../theme/theme";
import type { ClientSummary } from "../types/models";
import { money } from "../utils/format";

export const PIE_COLORS = [
  "#2367E8",
  "#068D6E",
  "#F1AA34",
  "#E05263",
  "#7C4DFF",
  "#00A3C4",
];

type Props = {
  title: string;
  clients: ClientSummary[];
  onSelectClient: (client: ClientSummary, color: string) => void;
};

type PieSlice = {
  client: ClientSummary;
  color: string;
  percentage: number;
  startAngle: number;
  endAngle: number;
};

const CHART_SIZE = 210;
const CENTER = CHART_SIZE / 2;
const RADIUS = 94;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

function createSlicePath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;
}

function buildSlices(clients: ClientSummary[]): PieSlice[] {
  const validClients = clients.filter((client) => client.totalSales > 0);
  const total = validClients.reduce((sum, client) => sum + client.totalSales, 0);

  return validClients.reduce<PieSlice[]>((acc, client, index) => {
    const ratio = total > 0 ? client.totalSales / total : 0;
    const sweep = ratio * 360;
    const startAngle = acc.length === 0 ? -90 : acc[acc.length - 1].endAngle;
    const endAngle = startAngle + sweep;

    acc.push({
      client,
      color: PIE_COLORS[index % PIE_COLORS.length],
      percentage: ratio * 100,
      startAngle,
      endAngle,
    });

    return acc;
  }, []);
}

export function ClientPieChart({ title, clients, onSelectClient }: Props) {
  const slices = buildSlices(clients);

  return (
    <View style={styles.card}>
      <Text variant="titleMedium" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.subtitle}>
        Müştəri məlumatları və satışları üçün dilimə toxunun
      </Text>

      {slices.length === 0 ? (
        <Text style={styles.empty}>
          Hələ müştəri satış məlumatı yoxdur.
        </Text>
      ) : (
        <>
          <View style={styles.chartWrapper}>
            <Svg width={CHART_SIZE} height={CHART_SIZE}>
              {slices.map((slice) => {
                const sweep = slice.endAngle - slice.startAngle;
                const midAngle = (slice.startAngle + slice.endAngle) / 2;
                const labelPos =
                  slices.length === 1
                    ? { x: CENTER, y: CENTER }
                    : polarToCartesian(CENTER, CENTER, RADIUS * 0.62, midAngle);

                const handlePress = () => onSelectClient(slice.client, slice.color);

                return (
                  <G key={slice.client.id} onPress={handlePress}>
                    {sweep >= 359.99 ? (
                      <Circle
                        cx={CENTER}
                        cy={CENTER}
                        r={RADIUS}
                        fill={slice.color}
                        onPress={handlePress}
                      />
                    ) : (
                      <Path
                        d={createSlicePath(
                          CENTER,
                          CENTER,
                          RADIUS,
                          slice.startAngle,
                          slice.endAngle,
                        )}
                        fill={slice.color}
                        stroke={palette.surface}
                        strokeWidth={2}
                        onPress={handlePress}
                      />
                    )}

                    {slice.percentage >= 8 && (
                      <SvgText
                        x={labelPos.x}
                        y={labelPos.y}
                        fill="#FFFFFF"
                        fontSize={12}
                        fontWeight="700"
                        textAnchor="middle"
                        alignmentBaseline="central"
                        onPress={handlePress}
                      >
                        {`${Math.round(slice.percentage)}%`}
                      </SvgText>
                    )}
                  </G>
                );
              })}
            </Svg>
          </View>

          <View style={styles.legend}>
            {slices.map((slice) => (
              <Pressable
                key={slice.client.id}
                onPress={() => onSelectClient(slice.client, slice.color)}
                style={({ pressed }) => [
                  styles.legendRow,
                  pressed && styles.legendRowPressed,
                ]}
              >
                <View style={styles.legendLeft}>
                  <View
                    style={[styles.dot, { backgroundColor: slice.color }]}
                  />
                  <View style={styles.legendTextGroup}>
                    <Text style={styles.clientName} numberOfLines={1}>
                      {slice.client.name}
                    </Text>
                    <Text style={styles.clientMeta}>
                      {slice.client.salesCount} satış
                    </Text>
                  </View>
                </View>

                <View style={styles.legendRight}>
                  <Text style={styles.clientAmount}>
                    {money(slice.client.totalSales)}
                  </Text>
                  <Text style={styles.clientPercent}>
                    {slice.percentage.toFixed(1)}%
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    backgroundColor: palette.surface,
    borderRadius: 18,
    marginTop: 18,
  },

  title: {
    fontWeight: "700",
    color: palette.navy,
  },

  subtitle: {
    color: palette.muted,
    fontSize: 12,
    marginTop: 4,
  },

  empty: {
    color: palette.muted,
    paddingVertical: 25,
    textAlign: "center",
  },

  chartWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    marginBottom: 14,
  },

  legend: {
    gap: 8,
  },

  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: palette.background,
  },

  legendRowPressed: {
    opacity: 0.72,
  },

  legendLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },

  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },

  legendTextGroup: {
    flex: 1,
  },

  clientName: {
    color: palette.navy,
    fontWeight: "600",
    fontSize: 14,
  },

  clientMeta: {
    color: palette.muted,
    fontSize: 11,
    marginTop: 2,
  },

  legendRight: {
    alignItems: "flex-end",
  },

  clientAmount: {
    color: palette.navy,
    fontWeight: "700",
    fontSize: 13,
  },

  clientPercent: {
    color: palette.muted,
    fontSize: 11,
    marginTop: 2,
  },
});
