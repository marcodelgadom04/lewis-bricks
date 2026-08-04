import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/StateView";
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
  const { id: rawId } = useLocalSearchParams<{ id?: string | string[] }>();
  const candidateId = Array.isArray(rawId) ? rawId[0] : rawId;
  const productId = typeof candidateId === "string" ? candidateId.trim() : "";
  const hasValidProductId = Boolean(
    productId && productId !== "undefined" && productId !== "null",
  );
  const { width: viewportWidth } = useWindowDimensions();
  const t = useAppTheme();
  const client = useQueryClient();
  const autoRefreshId = useRef<string | null>(null);
  const product = useQuery({
    queryKey: ["product", productId],
    queryFn: () => getProduct(productId),
    enabled: hasValidProductId,
  });
  const valuation = useQuery({
    queryKey: ["valuation", productId],
    queryFn: () => valuationService.current(productId),
    enabled: hasValidProductId,
  });
  const history = useQuery({
    queryKey: ["valuation", productId, "history"],
    queryFn: () => valuationService.history(productId),
    enabled: hasValidProductId,
  });
  const offers = useQuery({
    queryKey: ["offers", productId],
    queryFn: () => offersService.list(productId),
    enabled: hasValidProductId,
  });
  const [valuationMessage, setValuationMessage] = useState<string | null>(null);
  const refreshValuation = useMutation({
    mutationFn: () => valuationService.refresh(productId),
    onSuccess: (result) => {
      setValuationMessage(
        result.refreshed
          ? null
          : result.providersUnavailable.length
            ? `No pudimos consultar ${result.providersUnavailable.join(", ")} todavía.`
            : "Aún no hay una valuación disponible para esta pieza.",
      );
      void client.invalidateQueries({ queryKey: ["valuation", productId] });
      void valuation.refetch();
      void history.refetch();
    },
    onError: () =>
      setValuationMessage(
        "No pudimos actualizar la valuación. Conservaremos la última información disponible.",
      ),
  });
  const favorite = useMutation({
    mutationFn: () =>
      api("/favorites", {
        method: "POST",
        body: JSON.stringify({ type: "PRODUCT", productId }),
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["favorites"] });
      Alert.alert("Guardado", "Producto agregado a favoritos.");
    },
    onError: (e: Error) => Alert.alert("Favoritos", e.message),
  });
  useEffect(() => {
    if (!hasValidProductId || autoRefreshId.current === productId) return;
    autoRefreshId.current = productId;
    refreshValuation.mutate();
    // A detail view is a deliberate request for the latest known valuation.
    // The backend caches the provider response, so this does not repeat paid calls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasValidProductId, productId]);
  if (!hasValidProductId)
    return (
      <AppScreen>
        <AppHeader title="Producto" />
        <Card>
          <AppText variant="subtitle">No pudimos abrir este producto.</AppText>
          <AppText style={{ color: t.colors.muted }}>
            Esta coincidencia no tiene una referencia válida. Intenta buscarla nuevamente.
          </AppText>
        </Card>
      </AppScreen>
    );
  if (product.isLoading)
    return (
      <ProductDetailSkeleton />
    );
  if (product.isError || !product.data)
    return (
      <AppScreen>
        <ErrorState onRetry={() => void product.refetch()} />
      </AppScreen>
    );
  const p = product.data;
  const images = [p.imageUrl, ...(p.additionalImages ?? [])].filter(
    (uri): uri is string => Boolean(uri),
  );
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
        {images.length ? images.map((uri) => (
            <View
              key={uri}
              style={[styles.hero, { width: viewportWidth, backgroundColor: t.colors.primarySoft }]}
            >
              <Image
                source={{ uri }}
                style={styles.heroImage}
                contentFit="contain"
                contentPosition="center"
              />
            </View>
          )) : (
          <View style={[styles.hero, { width: viewportWidth, backgroundColor: t.colors.primarySoft }]}>
            <Ionicons name="cube-outline" size={72} color={t.colors.primary} />
          </View>
        )}
      </ScrollView>
      <View style={styles.content}>
        <AppText variant="caption" style={{ color: t.colors.primary }}>
          {p.type === "SET" ? "SET" : "MINIFIGURA"} ·{" "}
          {p.theme ?? "Tema sin especificar"}
        </AppText>
        <AppText variant="title">{p.name}</AppText>
        <AppText style={{ color: t.colors.muted }}>
          {p.description ?? "Descripción no disponible en la fuente actual."}
        </AppText>
        <View style={styles.facts}>
          <Fact label="Año" value={p.releaseYear?.toString() ?? "N/D"} />
          <Fact label="Piezas" value={p.piecesCount?.toString() ?? "N/D"} />
          <Fact
            label="Minifiguras"
            value={p.minifiguresCount?.toString() ?? "N/D"}
          />
          <Fact label="Estado" value={lifecycleLabel(p.lifecycleStatus)} />
          <Fact
            label="Precio original"
            value={formatRetailPrice(p.retailPrice, p.currency)}
          />
        </View>
        <AppButton
          title="Agregar al inventario"
          icon="add"
          onPress={() => router.push(`/inventory/add?productId=${p.id}`)}
        />
        <View>
          <SectionHeader title="Valuación" />
          {valuation.isLoading ? (
            <Card style={styles.valueSkeleton} accessibilityRole="progressbar" accessibilityLabel="Consultando valuación">
              <View style={[styles.skeletonLine, { backgroundColor: t.colors.primarySoft }]} />
              <View style={[styles.skeletonLineShort, { backgroundColor: t.colors.primarySoft }]} />
            </Card>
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
                {valuationMessage ?? "Sin valuación disponible. No mostraremos un precio inventado."}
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
                    {offer.marketplace} · {offer.condition ?? "Sin condición"}
                  </AppText>
                  <AppText variant="caption" style={{ color: t.colors.muted }}>
                    {offer.priceCompleteness === "COMPLETE"
                      ? "Precio total comparable"
                      : "Envío o impuestos no disponibles"}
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
          {offers.data?.externalSearchLinks.length ? (
            <View style={styles.externalSearches}>
              {offers.data.externalSearchLinks.map((link) => (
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
            </View>
          ) : null}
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
          Última actualización: {new Date(p.updatedAt).toLocaleDateString("es-MX")}
        </AppText>
      </View>
    </AppScreen>
  );
}

function ProductDetailSkeleton() {
  const t = useAppTheme();
  return (
    <AppScreen>
      <View style={styles.skeletonHeader}>
        <View style={[styles.skeletonCircle, { backgroundColor: t.colors.primarySoft }]} />
        <View style={[styles.skeletonTitle, { backgroundColor: t.colors.primarySoft }]} />
      </View>
      <View style={[styles.skeletonHero, { backgroundColor: t.colors.primarySoft }]} />
      <View style={styles.content} accessibilityRole="progressbar" accessibilityLabel="Cargando detalle de la pieza">
        <View style={[styles.skeletonTitle, { backgroundColor: t.colors.primarySoft }]} />
        <View style={[styles.skeletonDescription, { backgroundColor: t.colors.primarySoft }]} />
        <View style={[styles.skeletonDescriptionShort, { backgroundColor: t.colors.primarySoft }]} />
        <View style={styles.facts}>
          {Array.from({ length: 4 }, (_, index) => (
            <View key={index} style={[styles.skeletonFact, { backgroundColor: t.colors.primarySoft }]} />
          ))}
        </View>
      </View>
    </AppScreen>
  );
}

function lifecycleLabel(status: string) {
  const labels: Record<string, string> = {
    ANNOUNCED: "Anunciado",
    UPCOMING: "Próximamente",
    AVAILABLE: "Disponible",
    RETIRING_SOON: "Próximo a retirarse",
    RETIRED: "Retirado",
    UNKNOWN: "Sin información",
  };
  return labels[status] ?? "Sin información";
}

function formatRetailPrice(price?: string, currency?: string) {
  if (!price) return "No disponible";
  return `${currency ?? "USD"} ${Number(price).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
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
    height: 280,
    alignItems: "center",
    justifyContent: "center",
  },
  heroImage: { width: "100%", height: "100%", alignSelf: "center" },
  content: { gap: spacing.lg, paddingTop: spacing.md },
  facts: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  fact: { width: "47%", gap: 2 },
  values: { gap: spacing.md },
  valueSkeleton: { gap: spacing.sm, minHeight: 92, justifyContent: "center" },
  skeletonLine: { height: 18, borderRadius: radius.sm, width: "72%" },
  skeletonLineShort: { height: 13, borderRadius: radius.sm, width: "44%" },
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
  externalSearches: { gap: spacing.sm },
  skeletonHeader: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  skeletonCircle: { width: 44, height: 44, borderRadius: radius.md },
  skeletonTitle: { height: 24, width: "54%", borderRadius: radius.sm },
  skeletonHero: { height: 280, marginHorizontal: -spacing.md, borderRadius: radius.md },
  skeletonDescription: { height: 18, width: "86%", borderRadius: radius.sm },
  skeletonDescriptionShort: { height: 18, width: "62%", borderRadius: radius.sm },
  skeletonFact: { width: "47%", height: 52, borderRadius: radius.sm },
});
