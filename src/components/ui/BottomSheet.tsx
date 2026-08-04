import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { useCallback, useEffect, useMemo, useRef, type PropsWithChildren, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import { AppText } from "./AppText";

type Props = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  snapPoints?: string[];
  scrollable?: boolean;
}>;

function FullWindowSheetContainer({ children }: PropsWithChildren) {
  return <FullWindowOverlay>{children}</FullWindowOverlay>;
}

/**
 * Base for every sheet in the app. It always mounts above navigation, starts
 * from the physical bottom edge, and exposes the same drag close/expand gesture.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  trailing,
  snapPoints: suppliedSnapPoints,
  scrollable = false,
  children,
}: Props) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const modalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(
    () => suppliedSnapPoints ?? ["44%", "86%"],
    [suppliedSnapPoints],
  );

  useEffect(() => {
    if (visible) {
      modalRef.current?.present();
      return;
    }

    modalRef.current?.dismiss();
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={modalRef}
      index={0}
      snapPoints={snapPoints}
      topInset={insets.top + spacing.sm}
      bottomInset={0}
      enablePanDownToClose
      enableDynamicSizing={false}
      enableOverDrag={false}
      keyboardBehavior="interactive"
      android_keyboardInputMode="adjustResize"
      // CameraView is a native surface on iOS. Rendering the modal in the
      // full-window layer keeps every sheet above it, including scan results.
      containerComponent={Platform.OS === "ios" ? FullWindowSheetContainer : undefined}
      onDismiss={onClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.line,
        borderWidth: StyleSheet.hairlineWidth,
      }}
      handleIndicatorStyle={{ backgroundColor: theme.colors.line }}
      style={styles.modal}
    >
      <SheetContent
        scrollable={scrollable}
        bottomPadding={insets.bottom + spacing.md}
      >
        <View style={styles.header}>
          <View style={styles.copy}>
            <AppText variant="subtitle">{title}</AppText>
            {subtitle ? (
              <AppText variant="caption" style={{ color: theme.colors.muted }}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
          {trailing ?? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              hitSlop={10}
              onPress={() => modalRef.current?.dismiss()}
              style={[styles.close, { backgroundColor: theme.colors.primarySoft }]}
            >
              <Ionicons name="close" size={19} color={theme.colors.text} />
            </Pressable>
          )}
        </View>
        {children}
      </SheetContent>
    </BottomSheetModal>
  );
}

function SheetContent({
  scrollable,
  bottomPadding,
  children,
}: PropsWithChildren<{ scrollable: boolean; bottomPadding: number }>) {
  const contentStyle = [styles.content, { paddingBottom: bottomPadding }];

  if (scrollable) {
    return <BottomSheetScrollView contentContainerStyle={contentStyle}>{children}</BottomSheetScrollView>;
  }

  return <BottomSheetView style={contentStyle}>{children}</BottomSheetView>;
}

const styles = StyleSheet.create({
  modal: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: "hidden",
  },
  content: { paddingHorizontal: spacing.md, gap: spacing.md },
  header: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  copy: { flex: 1, gap: 3 },
  close: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
