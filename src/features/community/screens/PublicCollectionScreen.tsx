import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateView";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { homeService } from "@/features/home/services/home-service";

export function PublicCollectionScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const collection = useQuery({
    queryKey: ["community", userId],
    queryFn: () => homeService.publicCollection(userId),
    enabled: Boolean(userId),
  });
  const theme = useAppTheme();

  if (collection.isLoading) return <AppScreen><LoadingState label="Cargando colección..." /></AppScreen>;
  if (collection.isError || !collection.data) return <AppScreen><ErrorState onRetry={() => void collection.refetch()} /></AppScreen>;

  const { owner, items } = collection.data;
  const initial = owner.displayName.trim().charAt(0).toUpperCase();
  return (
    <AppScreen>
      <AppHeader title="Colección pública" />
      <Card style={styles.owner}>
        {owner.avatarUrl ? <Image source={{ uri: owner.avatarUrl }} style={styles.avatar} /> : <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}><AppText variant="subtitle" style={{ color: theme.colors.onPrimary }}>{initial}</AppText></View>}
        <View style={styles.ownerCopy}>
          <AppText variant="title">{owner.displayName}</AppText>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>{owner.uniqueProducts} piezas distintas · {owner.totalUnits} unidades</AppText>
        </View>
      </Card>
      <View style={[styles.notice, { backgroundColor: theme.colors.primarySoft }]}>
        <Ionicons name="eye-outline" size={18} color={theme.colors.primary} />
        <AppText variant="caption" style={[styles.noticeCopy, { color: theme.colors.text }]}>Esta vista muestra únicamente las piezas y cantidades que su dueño eligió compartir. Sus precios y datos personales permanecen privados.</AppText>
      </View>
      {items.length ? <View style={styles.grid}>{items.map((item) => <PublicProductCard key={item.product.id} product={item.product} quantity={item.quantity} />)}</View> : <EmptyState title="Esta colección está vacía" message="Aún no hay piezas públicas para mostrar." />}
    </AppScreen>
  );
}

function PublicProductCard({ product, quantity }: { product: { id: string; name: string; imageUrl?: string; itemNumber: string; type: string; theme?: string }; quantity: number }) {
  const theme = useAppTheme();
  return <Card style={styles.product}><View style={[styles.imageBox, { backgroundColor: theme.colors.primarySoft }]}>{product.imageUrl ? <Image source={{ uri: product.imageUrl }} style={styles.image} contentFit="contain" /> : <Ionicons name="cube-outline" size={36} color={theme.colors.muted} />}</View><AppText variant="caption" style={{ color: theme.colors.primary }}>{product.type === "SET" ? "SET" : "MINIFIGURA"} · {product.itemNumber}</AppText><AppText variant="label" numberOfLines={2}>{product.name}</AppText><AppText variant="caption" style={{ color: theme.colors.muted }}>{quantity} {quantity === 1 ? "unidad" : "unidades"}{product.theme ? ` · ${product.theme}` : ""}</AppText></Card>;
}

const styles = StyleSheet.create({
  owner: { marginTop: spacing.lg, flexDirection: "row", alignItems: "center", gap: spacing.md },
  avatar: { width: 68, height: 68, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  ownerCopy: { flex: 1, gap: 3 },
  notice: { marginTop: spacing.sm, borderRadius: radius.md, padding: spacing.sm, flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" },
  noticeCopy: { flex: 1, lineHeight: 18 },
  grid: { marginTop: spacing.md, flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  product: { width: "48.6%", padding: spacing.sm, gap: 4 },
  imageBox: { height: 132, borderRadius: radius.md, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  image: { width: "100%", height: "100%" },
});
