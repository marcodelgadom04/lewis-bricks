import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { AppText } from "@/components/ui/AppText";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { Product } from "@/types/api";
import { PhotoMatchesSheet } from "../components/PhotoMatchesSheet";
import {
  identifyCatalogPhoto,
  linkBrickEconomyReference,
  resolveCatalogBarcode,
  type CatalogPhotoIdentification,
} from "../services/catalog-service";

type ScanMode = "barcode" | "photo";

export function CatalogScanScreen() {
  const theme = useAppTheme();
  const params = useLocalSearchParams<{ mode?: ScanMode }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<ScanMode>(params.mode === "barcode" ? "barcode" : "photo");
  const [torch, setTorch] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [photoResult, setPhotoResult] = useState<CatalogPhotoIdentification | null>(null);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState<string | null>(null);
  const camera = useRef<CameraView>(null);
  const insets = useSafeAreaInsets();

  const close = () => router.back();
  const showCatalog = (query: string, type?: "SET" | "MINIFIGURE") => {
    router.replace({
      pathname: "/catalog",
      params: { q: query, type: type ?? "", source: mode },
    } as never);
  };

  const onBarcodeScanned = async ({ data }: { data: string }) => {
    if (processing || !data.trim()) return;
    setProcessing(true);
    try {
      const result = await resolveCatalogBarcode(data.trim());
      showCatalog(result.query, result.type);
    } catch (error) {
      setProcessing(false);
      Alert.alert(
        "No encontramos este código",
        error instanceof Error ? error.message : "Intenta leerlo nuevamente o busca el número de la caja.",
      );
    }
  };

  const takePhoto = async () => {
    if (processing) return;
    if (!cameraReady) {
      Alert.alert("La cámara se está preparando", "Espera un momento e inténtalo de nuevo.");
      return;
    }
    try {
      setProcessing(true);
      const picture = await camera.current?.takePictureAsync({
        // Keep the image below the backend upload limit without sacrificing
        // enough detail for the recognition model.
        quality: 0.48,
        base64: false,
        exif: false,
      });
      if (!picture?.uri) throw new Error("No pudimos leer la foto.");
      setCapturedPhotoUri(picture.uri);
      if (__DEV__) {
        console.info("[catalog-scan] Foto capturada; enviando identificación", {
          width: picture.width,
          height: picture.height,
        });
      }
      const result = await identifyCatalogPhoto(picture.uri);
      if (!result.query) {
        throw new Error("No pudimos identificar una pieza o caja en la foto. Intenta con mejor luz.");
      }
      if (__DEV__) console.info("[catalog-scan] Identificación recibida", { confidence: result.confidence, type: result.type });
      setPhotoResult(result);
      setProcessing(false);
    } catch (error) {
      setProcessing(false);
      setCapturedPhotoUri(null);
      if (__DEV__) console.warn("[catalog-scan] Falló la identificación", error);
      Alert.alert(
        "No pudimos identificar la foto",
        error instanceof Error ? error.message : "Intenta tomar otra foto.",
      );
    }
  };

  const selectPhotoMatch = async (product: Product) => {
    const productId = typeof product.id === "string" ? product.id.trim() : "";
    if (!productId || productId === "undefined" || productId === "null") {
      Alert.alert(
        "No pudimos abrir esta coincidencia",
        "Intenta buscarla manualmente para elegir una referencia válida.",
      );
      return;
    }

    const result = photoResult;
    setProcessing(true);
    try {
      if (
        result?.type === "MINIFIGURE" &&
        result.confidence === "HIGH" &&
        result.brickEconomyItemNumber
      ) {
        await linkBrickEconomyReference(productId, result.brickEconomyItemNumber);
      }
    } catch (error) {
      if (__DEV__) {
        console.warn("[catalog-scan] No se pudo enlazar la referencia BrickEconomy", error);
      }
    } finally {
      setPhotoResult(null);
      setCapturedPhotoUri(null);
      setProcessing(false);
    }
    router.replace({ pathname: "/inventory/add", params: { productId } } as never);
  };

  const searchPhotoManually = () => {
    if (!photoResult) return;
    const result = photoResult;
    setPhotoResult(null);
    setCapturedPhotoUri(null);
    showCatalog(result.query, result.type);
  };

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.permission, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.permissionIcon, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons name="camera-outline" size={34} color={theme.colors.primary} />
        </View>
        <AppText variant="title" style={styles.center}>Necesitamos la cámara</AppText>
        <AppText style={[styles.center, { color: theme.colors.muted }]}>
          Lewis Bricks usa la cámara para leer códigos y ayudarte a identificar una pieza o una caja.
        </AppText>
        <AppButton title="Permitir cámara" icon="camera" onPress={() => void requestPermission()} />
        <AppButton title="Volver" variant="ghost" onPress={close} />
      </SafeAreaView>
    );
  }

  const barcode = mode === "barcode";
  return (
    <View style={styles.root}>
      {!photoResult ? (
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          onCameraReady={() => setCameraReady(true)}
          onMountError={(error) => {
            setCameraReady(false);
            Alert.alert("No pudimos abrir la cámara", error.message);
          }}
          onBarcodeScanned={barcode && !processing ? onBarcodeScanned : undefined}
        />
      ) : null}
      {capturedPhotoUri ? (
        <Image
          source={{ uri: capturedPhotoUri }}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {!photoResult ? (
        <View style={styles.overlay}>
          <View style={[styles.topRow, { paddingTop: Math.max(insets.top + spacing.md, spacing.xl) }]}>
            <Pressable accessibilityLabel="Cerrar cámara" onPress={close} style={styles.roundButton}>
              <Ionicons name="close" size={25} color="#FFFFFF" />
            </Pressable>
            <Pressable accessibilityLabel="Cambiar linterna" onPress={() => setTorch((value) => !value)} style={styles.roundButton}>
              <Ionicons name={torch ? "flash" : "flash-outline"} size={21} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.guideArea} pointerEvents="none">
            <View style={[styles.guide, barcode ? styles.barcodeGuide : styles.photoGuide]} />
          </View>

          <View style={[styles.bottomPanel, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            <View style={styles.modeSwitch}>
              <ModeButton active={barcode} label="Barras" icon="scan-outline" onPress={() => setMode("barcode")} />
              <ModeButton active={!barcode} label="Foto" icon="camera-outline" onPress={() => setMode("photo")} />
            </View>
            <AppText variant="subtitle" style={styles.lightText}>
              {barcode ? "Apunta al código de la caja" : cameraReady ? "Enfoca la minifigura o el set" : "Preparando cámara..."}
            </AppText>
            <AppText style={styles.helper}>
              {barcode
                ? "Úsalo para la caja. Si ves 77076, búscalo como identificador."
                : "La foto se envía solo para identificar la pieza y sugerirte resultados."}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Buscar identificador de set"
              onPress={() => router.replace("/catalog" as never)}
              style={styles.identifierSearch}
            >
              <Ionicons name="search-outline" size={16} color="#FFFFFF" />
              <AppText variant="caption" style={styles.lightText}>Buscar identificador, ej. 77076</AppText>
            </Pressable>
            {barcode ? (
              <View style={styles.scanningRow}>
                <Ionicons name="scan-outline" size={20} color="#FFFFFF" />
                <AppText variant="label" style={styles.lightText}>
                  {processing ? "Buscando en catálogo..." : "Esperando un código"}
                </AppText>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tomar foto"
                disabled={processing || !cameraReady}
                onPress={() => void takePhoto()}
                style={({ pressed }) => [styles.shutter, { opacity: pressed || processing || !cameraReady ? 0.72 : 1 }]}
              >
                {processing || !cameraReady ? <Ionicons name="hourglass-outline" size={27} color="#14213D" /> : <View style={styles.shutterInner} />}
              </Pressable>
            )}
          </View>
        </View>
      ) : null}
      {processing ? (
        <View pointerEvents="none" style={styles.processingOverlay}>
          <View style={styles.processingCard}>
            <ActivityIndicator size="small" color="#FED813" />
            <View style={styles.processingCopy}>
              <AppText variant="label" style={styles.lightText}>Analizando la foto</AppText>
              <AppText variant="caption" style={styles.processingHint}>
                Buscando sets y minifiguras parecidos.
              </AppText>
            </View>
          </View>
        </View>
      ) : null}
      <PhotoMatchesSheet
        visible={Boolean(photoResult)}
        onClose={() => {
          setPhotoResult(null);
          setCapturedPhotoUri(null);
        }}
        query={photoResult?.query ?? ""}
        type={photoResult?.type}
        confidence={photoResult?.confidence ?? "LOW"}
        note={photoResult?.note}
        matches={photoResult?.matches ?? []}
        onSelect={selectPhotoMatch}
        onManualSearch={searchPhotoManually}
      />
    </View>
  );
}

function ModeButton({ active, label, icon, onPress }: { active: boolean; label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.modeButton, active && styles.modeButtonActive]}>
      <Ionicons name={icon} size={17} color="#FFFFFF" />
      <AppText variant="caption" style={styles.lightText}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#081224" },
  overlay: { flex: 1, justifyContent: "space-between" },
  topRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: spacing.md },
  roundButton: { width: 46, height: 46, borderRadius: radius.md, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(8,18,36,0.62)" },
  guideArea: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xl },
  guide: { borderWidth: 2, borderColor: "#FFFFFF", borderRadius: radius.lg, backgroundColor: "rgba(8,18,36,0.18)" },
  barcodeGuide: { width: "100%", height: 142 },
  photoGuide: { width: 258, maxWidth: "100%", aspectRatio: 1 },
  bottomPanel: { alignItems: "center", paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.sm, backgroundColor: "rgba(8,18,36,0.84)", borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  modeSwitch: { flexDirection: "row", padding: 4, borderRadius: radius.pill, backgroundColor: "rgba(255,255,255,0.14)", gap: 4 },
  modeButton: { minWidth: 92, minHeight: 38, paddingHorizontal: spacing.sm, gap: 6, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", flexDirection: "row" },
  modeButtonActive: { backgroundColor: "rgba(255,255,255,0.22)" },
  lightText: { color: "#FFFFFF" },
  helper: { color: "#D7E5F9", textAlign: "center" },
  identifierSearch: { minHeight: 32, flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingHorizontal: spacing.sm },
  scanningRow: { height: 58, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  shutter: { width: 68, height: 68, borderRadius: radius.pill, marginVertical: spacing.sm, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" },
  shutterInner: { width: 53, height: 53, borderRadius: radius.pill, backgroundColor: "#FED813", borderWidth: 3, borderColor: "#14213D" },
  processingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(8,18,36,0.38)",
    paddingHorizontal: spacing.xl,
  },
  processingCard: {
    width: "100%",
    maxWidth: 310,
    minHeight: 88,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(8,18,36,0.9)",
  },
  processingCopy: { flex: 1, gap: 3 },
  processingHint: { color: "#D7E5F9" },
  permission: { flex: 1, padding: spacing.xl, justifyContent: "center", alignItems: "stretch", gap: spacing.md },
  permissionIcon: { alignSelf: "center", width: 76, height: 76, borderRadius: radius.xl, alignItems: "center", justifyContent: "center" },
  center: { textAlign: "center" },
});
