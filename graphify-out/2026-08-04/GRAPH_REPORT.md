# Graph Report - bricks-frontend  (2026-08-04)

## Corpus Check
- 116 files · ~106,374 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 617 nodes · 1678 edges · 57 communities (19 shown, 38 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7e14db8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react-native
- useAppTheme
- AddInventoryScreen.tsx
- DiscoverScreen.tsx
- devDependencies
- useSocialAuth.ts
- expo
- SearchScreen.tsx
- ProductDetailScreen.tsx
- ProfileScreen.tsx
- include
- dependencies
- reset-project.js
- eslint.config.js
- expo
- expo-apple-authentication
- InventoryScreen.tsx
- expo-constants
- expo-crypto
- expo-dev-client
- expo-file-system
- expo-font
- expo-glass-effect
- expo-image-picker
- expo-linking
- api-client.ts
- expo-router
- expo-secure-store
- CatalogScanScreen.tsx
- expo-status-bar
- expo-symbols
- expo-system-ui
- @expo/ui
- @expo/vector-icons
- expo-web-browser
- Bricks Mobile
- home-service.ts
- react-hook-form
- react-native-gesture-handler
- react-native-reanimated
- react-native-safe-area-context
- react-native-screens
- react-native-svg
- react-native-web
- react-native-worklets
- @shopify/flash-list
- @tanstack/react-query
- zod
- zustand
- admin-service.ts
- expo-device
- expo-image
- @gorhom/bottom-sheet
- react-dom
- react-native
- @react-native-community/datetimepicker

## God Nodes (most connected - your core abstractions)
1. `useAppTheme()` - 123 edges
2. `react-native` - 49 edges
3. `AppText()` - 39 edges
4. `spacing` - 37 edges
5. `api()` - 32 edges
6. `useAuthStore` - 29 edges
7. `radius` - 29 edges
8. `expo-router` - 27 edges
9. `react` - 26 edges
10. `Card()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `FavoritesScreen()` --references--> `react`  [EXTRACTED]
  src/features/favorites/screens/FavoritesScreen.tsx → package.json
- `AddToCollectionSheet()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/features/catalog/components/AddToCollectionSheet.tsx → src/theme/use-app-theme.ts
- `ProductDetailSkeleton()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/features/catalog/screens/ProductDetailScreen.tsx → src/theme/use-app-theme.ts
- `Fact()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/features/catalog/screens/ProductDetailScreen.tsx → src/theme/use-app-theme.ts
- `RecentSearches()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/features/catalog/screens/SearchScreen.tsx → src/theme/use-app-theme.ts

## Import Cycles
- None detected.

## Communities (57 total, 38 thin omitted)

### Community 0 - "react-native"
Cohesion: 0.09
Nodes (55): expo-image, expo-router, react-native, AppButton(), Props, styles, AppHeader(), styles (+47 more)

### Community 1 - "useAppTheme"
Cohesion: 0.05
Nodes (49): TabsLayout(), SectionHeader(), SkeletonBlock(), UserCard(), WelcomeScreen(), ProductCard(), trendLabel(), CommunityCollectionsScreen() (+41 more)

### Community 2 - "AddInventoryScreen.tsx"
Cohesion: 0.06
Nodes (44): jest, react, Index(), RootLayout(), DatePickerSheet(), DatePickerSheetProps, fromIsoDate(), toIsoDate() (+36 more)

### Community 3 - "DiscoverScreen.tsx"
Cohesion: 0.14
Nodes (22): DiscoverRoute(), Favorite, favoritesService, FavoriteType, DiscoverItem, DiscoverScreen(), DiscoverSection, fetchSection() (+14 more)

### Community 4 - "devDependencies"
Cohesion: 0.04
Nodes (44): eslint, eslint-config-expo, eslint-plugin-testing-library, jest, jest-expo, devDependencies, eslint, eslint-config-expo (+36 more)

### Community 5 - "useSocialAuth.ts"
Cohesion: 0.14
Nodes (16): appEnv, environmentSchema, optionalClientId, parsedEnvironment, AppleProfile, appleProfileKey(), askToLinkProvider(), resolveAppleProfile() (+8 more)

### Community 6 - "expo"
Cohesion: 0.05
Nodes (39): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler (+31 more)

### Community 7 - "SearchScreen.tsx"
Cohesion: 0.18
Nodes (11): ProductCardSkeleton(), useCatalogSearch(), useInfiniteCatalogSearch(), RecentSearches(), SearchScreen(), styles, CatalogSearchFilters, searchCatalog() (+3 more)

### Community 8 - "ProductDetailScreen.tsx"
Cohesion: 0.19
Nodes (12): Fact(), formatRetailPrice(), lifecycleLabel(), ProductDetailScreen(), ProductDetailSkeleton(), styles, getProduct(), PriceChart() (+4 more)

### Community 9 - "ProfileScreen.tsx"
Cohesion: 0.09
Nodes (21): expo-secure-store, ActionRow(), currencies, InfoRow(), languages, Metric(), ProfileScreen(), Selector() (+13 more)

### Community 10 - "include"
Cohesion: 0.15
Nodes (12): ./assets/*, expo-env.d.ts, expo/tsconfig.base, .expo/types/**/*.ts, **/*.ts, **/*.tsx, compilerOptions, paths (+4 more)

### Community 11 - "dependencies"
Cohesion: 0.18
Nodes (11): expo-auth-session, expo-camera, expo-network, expo-splash-screen, @hookform/resolvers, dependencies, expo-auth-session, expo-camera (+3 more)

### Community 12 - "reset-project.js"
Cohesion: 0.22
Nodes (7): exampleDirPath, fs, oldDirs, path, readline, rl, root

### Community 16 - "InventoryScreen.tsx"
Cohesion: 0.10
Nodes (23): conditionLabels, formatCurrency(), getValuation(), InventoryGroupCard(), styles, useInventoryGroups(), useInventorySummary(), CollectionInsightsScreen() (+15 more)

### Community 25 - "api-client.ts"
Cohesion: 0.16
Nodes (19): BarcodeCatalogMatch, getMinifigureSets(), getSetMinifigures(), identifyCatalogPhoto(), PhotoUploadResponse, PhotoUploadResult, responseMessage(), uploadCatalogPhoto() (+11 more)

### Community 28 - "CatalogScanScreen.tsx"
Cohesion: 0.18
Nodes (10): Filter, filters, PhotoMatchesSheet(), Props, styles, CatalogScanScreen(), ScanMode, styles (+2 more)

### Community 35 - "Bricks Mobile"
Cohesion: 0.20
Nodes (9): Bricks Mobile, Builds, Builds con EAS, Calidad, Configuracion, Ejecucion, Funciones implementadas, Requisitos (+1 more)

### Community 36 - "home-service.ts"
Cohesion: 0.32
Nodes (6): exploreCatalog(), useHome(), CommunityCollector, homeService, InventorySummary, PublicCollection

## Knowledge Gaps
- **212 isolated node(s):** `name`, `slug`, `version`, `orientation`, `icon` (+207 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAppTheme()` connect `useAppTheme` to `react-native`, `AddInventoryScreen.tsx`, `useSocialAuth.ts`, `expo`, `SearchScreen.tsx`, `ProductDetailScreen.tsx`, `ProfileScreen.tsx`, `InventoryScreen.tsx`, `CatalogScanScreen.tsx`?**
  _High betweenness centrality (0.362) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`, `expo`, `expo`, `expo-apple-authentication`, `expo-constants`, `expo-crypto`, `expo-dev-client`, `expo-file-system`, `expo-font`, `expo-glass-effect`, `expo-image-picker`, `expo-linking`, `expo-router`, `expo-secure-store`, `expo-status-bar`, `expo-symbols`, `expo-system-ui`, `@expo/ui`, `@expo/vector-icons`, `expo-web-browser`, `react-hook-form`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `react-native-web`, `react-native-worklets`, `@shopify/flash-list`, `@tanstack/react-query`, `zod`, `zustand`, `expo-device`, `expo-image`, `@gorhom/bottom-sheet`, `react-dom`, `react-native`, `@react-native-community/datetimepicker`?**
  _High betweenness centrality (0.349) - this node is a cross-community bridge._
- **Why does `FavoritesScreen()` connect `expo` to `react-native`, `useAppTheme`?**
  _High betweenness centrality (0.318) - this node is a cross-community bridge._
- **What connects `name`, `slug`, `version` to the rest of the system?**
  _212 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `react-native` be split into smaller, more focused modules?**
  _Cohesion score 0.08815097945532728 - nodes in this community are weakly interconnected._
- **Should `useAppTheme` be split into smaller, more focused modules?**
  _Cohesion score 0.05493863237872589 - nodes in this community are weakly interconnected._
- **Should `AddInventoryScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05552617662612375 - nodes in this community are weakly interconnected._