import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { confirmExternalLink } from "@/utils/external-link";
import { useAppTheme } from "@/theme/use-app-theme";
import { radius } from "@/theme/tokens";
import type { NewsArticle } from "@/features/news/services/news-service";

export function NewsCard({
  article,
  fullWidth = false,
}: {
  article: NewsArticle;
  fullWidth?: boolean;
}) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={() =>
        confirmExternalLink(article.articleUrl, article.source.name, true)
      }
    >
      <Card style={[styles.card, fullWidth && styles.fullWidth]}>
        {article.imageUrl ? (
          <Image
            source={{ uri: article.imageUrl }}
            style={styles.image}
            contentFit="cover"
          />
        ) : (
          <View
            style={[
              styles.image,
              { backgroundColor: theme.colors.primarySoft },
            ]}
          />
        )}
        <View style={styles.copy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>
            {article.source.isVerified ? "FUENTE VERIFICADA" : "FUENTE"} ·{" "}
            {article.source.name}
          </AppText>
          <AppText variant="label" numberOfLines={2}>
            {article.title}
          </AppText>
          <AppText
            variant="caption"
            numberOfLines={2}
            style={{ color: theme.colors.muted }}
          >
            {article.summary}
          </AppText>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            {new Date(article.publishedAt).toLocaleDateString("es-MX")}
          </AppText>
        </View>
      </Card>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: { width: 280, padding: 0, overflow: "hidden" },
  fullWidth: { width: "100%" },
  image: {
    width: "100%",
    height: 118,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  copy: { padding: 14, gap: 4 },
});
