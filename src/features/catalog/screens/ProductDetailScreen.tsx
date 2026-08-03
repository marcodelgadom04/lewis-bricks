import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/StateView";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { api } from "@/services/api-client";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { confirmExternalLink } from "@/utils/external-link";
import { offersService } from "@/features/offers/services/offers-service";
import { valuationService } from "@/features/valuations/services/valuation-service";
import { PriceChart } from "@/features/valuations/components/PriceChart";
import { getProduct } from "../services/catalog-service";

export function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useAppTheme();
  const client = useQueryClient();
  const product = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
  });
  const valuation = useQuery({
    queryKey: ["valuation", id],
    queryFn: () => valuationService.current(id),
  });
  const history = useQuery({
    queryKey: ["valuation", id, "history"],
    queryFn: () => valuationService.history(id),
  });
  const offers = useQuery({
    queryKey: ["offers", id],
    queryFn: () => offersService.list(id),
  });
  const favorite = useMutation({
    mutationFn: () =>
      api("/favorites", {
        method: "POST",
        body: JSON.stringify({ type: "PRODUCT", productId: id }),
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["favorites"] });
      Alert.alert("Guardado", "Producto agregado a favoritos.");
    },
    onError: (e: Error) => Alert.alert("Favoritos", e.message),
  });
  if (product.isLoading)
    return (
      <AppScreen>
        <LoadingState />
      </AppScreen>
    );
  if (product.isError || !product.data)
    return (
      <AppScreen>
        <ErrorState onRetry={() => void product.refetch()} />
      </AppScreen>
    );
  const p = product.data;
  return (
    <AppScreen>
      <AppHeader
        title={p.itemNumber}
        action={
          <Pressable
            accessibilityLabel="Agregar a favoritos"
            onPress={() => favorite.mutate()}
            style={[
              styles.headerAction,
              { backgroundColor: t.colors.surface, borderColor: t.colors.line },
            ]}
          >
            <Ionicons name="heart-outline" size={21} color={t.colors.primary} />
          </Pressable>
        }
      />
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.gallery}
      >
        {[p.imageUrl, ...(p.additionalImages ?? [])]
          .filter(Boolean)
          .map((uri) => (
            <View
              key={uri}
              style={[styles.hero, { backgroundColor: t.colors.primarySoft }]}
            >
              <Image
                source={{ uri }}
                style={styles.heroImage}
                contentFit="contain"
              />
            </View>
          ))}
      </ScrollView>
      <View style={styles.content}>
        <AppText variant="caption" style={{ color: t.colors.primary }}>
          {p.type === "SET" ? "SET" : "MINIFIGURA"} ·{" "}
          {p.theme ?? "Tema sin especificar"}
        </AppText>
        <AppText variant="title">{p.name}</AppText>
        <AppText style={{ color: t.colors.muted }}>
          {p.description ?? "Descripcion no disponible en la fuente actual."}
        </AppText>
        <View style={styles.facts}>
          <Fact label="Ano" value={p.releaseYear?.toString() ?? "N/D"} />
          <Fact label="Piezas" value={p.piecesCount?.toString() ?? "N/D"} />
          <Fact
            label="Minifiguras"
            value={p.minifiguresCount?.toString() ?? "N/D"}
          />
          <Fact label="Estado" value={p.lifecycleStatus} />
        </View>
        <AppButton
          title="Agregar al inventario"
          icon="add"
          onPress={() => router.push(`/inventory/add?productId=${p.id}`)}
        />
        <View>
          <SectionHeader title="Valuacion" />
          {valuation.isLoading ? (
            <LoadingState />
          ) : valuation.data?.values.length ? (
            <Card style={styles.values}>
              {valuation.data.values.map((v) => (
                <View key={v.condition} style={styles.valueRow}>
                  <View>
                    <AppText
                      variant="caption"
                      style={{ color: t.colors.muted }}
                    >
                      {v.condition === "NEW" ? "Valor nuevo" : "Valor usado"}
                    </AppText>
                    <AppText variant="subtitle">
                      {v.currency}{" "}
                      {Number(v.estimatedValue).toLocaleString("es-MX")}
                    </AppText>
                  </View>
                  <View style={styles.right}>
                    <AppText variant="caption">{v.source}</AppText>
                    <AppText
                      variant="caption"
                      style={{ color: t.colors.muted }}
                    >
                      {v.method === "PROVIDER"
                        ? "Proveedor"
                        : v.method === "MANUAL"
                          ? "Manual"
                          : "Calculado"}{" "}
                      · confianza {v.confidence}
                    </AppText>
                  </View>
                </View>
              ))}
              <PriceChart points={history.data?.items ?? []} />
              <AppText variant="caption" style={{ color: t.colors.muted }}>
                {valuation.data.disclaimer} Actualizado:{" "}
                {valuation.data.retrievedAt
                  ? new Date(valuation.data.retrievedAt).toLocaleDateString(
                      "es-MX",
                    )
                  : "N/D"}
                {valuation.data.isStale ? " · Datos desactualizados" : ""}
              </AppText>
            </Card>
          ) : (
            <Card>
              <AppText style={{ color: t.colors.muted }}>
                Sin valuacion disponible. No mostraremos un precio inventado.
              </AppText>
            </Card>
          )}
        </View>
        <View>
          <SectionHeader title="Ofertas" />
          {offers.data?.items.map((offer) => (
            <Pressable
              key={offer.id}
              onPress={() =>
                confirmExternalLink(offer.externalUrl, offer.marketplace)
              }
            >
              <Card style={styles.offer}>
                <View style={{ flex: 1 }}>
                  <AppText variant="label">
                    {offer.marketplace} · {offer.condition ?? "Sin condicion"}
                  </AppText>
                  <AppText variant="caption" style={{ color: t.colors.muted }}>
                    {offer.priceCompleteness === "COMPLETE"
                      ? "Precio total comparable"
                      : "Envio o impuestos no disponibles"}
                  </AppText>
                </View>
                <View style={styles.right}>
                  {offer.isBestComparable ? (
                    <AppText
                      variant="caption"
                      style={{ color: t.colors.primary }}
                    >
                      MEJOR COMPARABLE
                    </AppText>
                  ) : null}
                  <AppText variant="subtitle">
                    {offer.currency}{" "}
                    {Number(offer.totalPrice ?? offer.itemPrice).toLocaleString(
                      "es-MX",
                    )}
                  </AppText>
                </View>
              </Card>
            </Pressable>
          ))}
          {offers.data?.externalSearchLinks.map((link) => (
            <AppButton
              key={link.marketplace}
              title={`Buscar en ${link.marketplace}`}
              variant="secondary"
              onPress={() =>
                confirmExternalLink(link.externalUrl, link.marketplace)
              }
              icon="open-outline"
            />
          ))}
          {!offers.data?.items.length &&
          !offers.data?.externalSearchLinks.length ? (
            <Card>
              <AppText style={{ color: t.colors.muted }}>
                No hay ofertas verificadas disponibles.
              </AppText>
            </Card>
          ) : null}
        </View>
        <AppText variant="caption" style={{ color: t.colors.muted }}>
          Fuente de catalogo: {p.source} · Ultima actualizacion:{" "}
          {new Date(p.updatedAt).toLocaleDateString("es-MX")}
        </AppText>
      </View>
    </AppScreen>
  );
}
function Fact({ label, value }: { label: string; value: string }) {
  const t = useAppTheme();
  return (
    <View style={styles.fact}>
      <AppText variant="caption" style={{ color: t.colors.muted }}>
        {label}
      </AppText>
      <AppText variant="label" numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  headerAction: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  gallery: { marginHorizontal: -16 },
  hero: {
    width: 360,
    maxWidth: "100%",
    height: 280,
    alignItems: "center",
    justifyContent: "center",
  },
  heroImage: { width: "100%", height: "100%" },
  content: { gap: spacing.lg, paddingTop: spacing.md },
  facts: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  fact: { width: "47%", gap: 2 },
  values: { gap: spacing.md },
  valueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  right: { alignItems: "flex-end", flexShrink: 1 },
  offer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
});
