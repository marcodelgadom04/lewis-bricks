import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { confirmExternalLink } from "@/utils/external-link";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { Offer } from "@/features/offers/services/offers-service";

export function OfferCard({
  offer,
  fullWidth = false,
}: {
  offer: Offer;
  fullWidth?: boolean;
}) {
  const theme = useAppTheme();
  const total = offer.totalPrice
    ? Number(offer.totalPrice)
    : Number(offer.itemPrice);
  return (
    <Pressable
      onPress={() => confirmExternalLink(offer.externalUrl, offer.marketplace)}
    >
      <Card style={[styles.card, fullWidth && styles.fullWidth]}>
        {offer.product.imageUrl ? (
          <Image
            source={{ uri: offer.product.imageUrl }}
            style={[
              styles.image,
              { backgroundColor: theme.colors.primarySoft },
            ]}
            contentFit="contain"
          />
        ) : (
          <View
            style={[
              styles.image,
              { backgroundColor: theme.colors.primarySoft },
            ]}
          />
        )}
        <AppText variant="caption" style={{ color: theme.colors.primary }}>
          {offer.marketplace} · {offer.condition ?? "Condicion no indicada"}
        </AppText>
        <AppText variant="label" numberOfLines={2}>
          {offer.product.name}
        </AppText>
        <AppText variant="subtitle">
          {new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: offer.currency,
          }).format(total)}
        </AppText>
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          {offer.priceCompleteness === "COMPLETE"
            ? "Total con envio disponible"
            : "Precio incompleto · revisa el sitio"}
        </AppText>
      </Card>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: { width: 220, gap: spacing.xs },
  fullWidth: { width: "100%" },
  image: { height: 118, width: "100%", borderRadius: radius.md },
});
