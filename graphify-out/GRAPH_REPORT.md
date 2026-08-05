# Graph Report - bricks-frontend  (2026-08-04)

## Corpus Check
- 116 files · ~106,432 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 618 nodes · 1682 edges · 58 communities (19 shown, 39 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7e14db8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react-native
- InventoryProductScreen.tsx
- AddInventoryScreen.tsx
- DiscoverScreen.tsx
- devDependencies
- useAuthStore
- expo
- SearchScreen.tsx
- ProductDetailScreen.tsx
- ProfileScreen.tsx
- include
- dependencies
- reset-project.js
- eslint.config.js
- useAppTheme
- expo-apple-authentication
- CollectionInsightsScreen.tsx
- expo-constants
- expo-crypto
- expo-dev-client
- expo-file-system
- expo-font
- expo-glass-effect
- expo-image-picker
- expo-linking
- api.ts
- expo-router
- expo-secure-store
- expo-auth-session
- expo-status-bar
- expo-symbols
- expo-system-ui
- @expo/ui
- @expo/vector-icons
- expo-web-browser
- Bricks Mobile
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
- WelcomeScreen
- expo-device
- expo-image
- @gorhom/bottom-sheet
- react-dom
- react-native
- @react-native-community/datetimepicker
- SessionsScreen

## God Nodes (most connected - your core abstractions)
1. `useAppTheme()` - 123 edges
2. `react-native` - 49 edges
3. `AppText()` - 39 edges
4. `spacing` - 37 edges
5. `api()` - 33 edges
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

## Communities (58 total, 39 thin omitted)

### Community 0 - "react-native"
Cohesion: 0.09
Nodes (61): expo-image, expo-router, react, react-native, AppButton(), Props, styles, AppHeader() (+53 more)

### Community 1 - "InventoryProductScreen.tsx"
Cohesion: 0.12
Nodes (24): SkeletonBlock(), refreshCollectionQueries(), useInventoryActions(), boxLabel(), CatalogFact(), conditionLabel, estimateUnit(), formatDate() (+16 more)

### Community 2 - "AddInventoryScreen.tsx"
Cohesion: 0.06
Nodes (42): DatePickerSheet(), DatePickerSheetProps, fromIsoDate(), toIsoDate(), BoxConditionPicker(), boxConditions, BoxConditionValue, ConditionPicker() (+34 more)

### Community 3 - "DiscoverScreen.tsx"
Cohesion: 0.10
Nodes (24): react, react, expo-web-browser, DiscoverRoute(), FavoritesScreen(), NewsCard(), styles, OfferCard() (+16 more)

### Community 4 - "devDependencies"
Cohesion: 0.04
Nodes (44): eslint, eslint-config-expo, eslint-plugin-testing-library, jest, jest-expo, devDependencies, eslint, eslint-config-expo (+36 more)

### Community 5 - "useAuthStore"
Cohesion: 0.09
Nodes (28): plugins, expo-apple-authentication, expo-secure-store, @react-native-community/datetimepicker, Index(), RootLayout(), AdminUsersScreen(), AppleProfile (+20 more)

### Community 6 - "expo"
Cohesion: 0.07
Nodes (27): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler (+19 more)

### Community 7 - "SearchScreen.tsx"
Cohesion: 0.13
Nodes (14): ProductCard(), ProductCardSkeleton(), trendLabel(), useCatalogSearch(), useInfiniteCatalogSearch(), RecentSearches(), SearchScreen(), styles (+6 more)

### Community 8 - "ProductDetailScreen.tsx"
Cohesion: 0.18
Nodes (13): SectionHeader(), Fact(), formatRetailPrice(), lifecycleLabel(), ProductDetailScreen(), ProductDetailSkeleton(), styles, getProduct() (+5 more)

### Community 9 - "ProfileScreen.tsx"
Cohesion: 0.18
Nodes (9): ActionRow(), currencies, InfoRow(), languages, Metric(), ProfileScreen(), Selector(), styles (+1 more)

### Community 10 - "include"
Cohesion: 0.13
Nodes (14): ./assets/*, expo-env.d.ts, expo/tsconfig.base, .expo/types/**/*.ts, jest, **/*.ts, **/*.tsx, compilerOptions (+6 more)

### Community 11 - "dependencies"
Cohesion: 0.18
Nodes (11): expo, expo-camera, expo-network, expo-splash-screen, @hookform/resolvers, dependencies, expo, expo-camera (+3 more)

### Community 12 - "reset-project.js"
Cohesion: 0.22
Nodes (7): exampleDirPath, fs, oldDirs, path, readline, rl, root

### Community 14 - "useAppTheme"
Cohesion: 0.10
Nodes (18): TabsLayout(), UserCard(), CommunityCollectionsScreen(), CommunityDirectorySkeleton(), CommunityRow(), PublicCollectionScreen(), PublicProductCard(), CollectionSummary() (+10 more)

### Community 16 - "CollectionInsightsScreen.tsx"
Cohesion: 0.13
Nodes (12): DistributionChart(), formatLabel(), styles, useInventoryGroups(), useInventorySummary(), CollectionInsightsScreen(), styles, ValueBar() (+4 more)

### Community 25 - "api.ts"
Cohesion: 0.06
Nodes (54): appEnv, environmentSchema, optionalClientId, parsedEnvironment, adminService, AdminUser, Filter, filters (+46 more)

### Community 35 - "Bricks Mobile"
Cohesion: 0.20
Nodes (9): Bricks Mobile, Builds, Builds con EAS, Calidad, Configuracion, Ejecucion, Funciones implementadas, Requisitos (+1 more)

## Knowledge Gaps
- **212 isolated node(s):** `name`, `slug`, `version`, `orientation`, `icon` (+207 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAppTheme()` connect `useAppTheme` to `react-native`, `InventoryProductScreen.tsx`, `AddInventoryScreen.tsx`, `DiscoverScreen.tsx`, `useAuthStore`, `SearchScreen.tsx`, `ProductDetailScreen.tsx`, `ProfileScreen.tsx`, `CollectionInsightsScreen.tsx`, `WelcomeScreen`, `api.ts`, `SessionsScreen`?**
  _High betweenness centrality (0.362) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `DiscoverScreen.tsx`, `devDependencies`, `expo-apple-authentication`, `expo-constants`, `expo-crypto`, `expo-dev-client`, `expo-file-system`, `expo-font`, `expo-glass-effect`, `expo-image-picker`, `expo-linking`, `expo-router`, `expo-secure-store`, `expo-auth-session`, `expo-status-bar`, `expo-symbols`, `expo-system-ui`, `@expo/ui`, `@expo/vector-icons`, `expo-web-browser`, `react-hook-form`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `react-native-web`, `react-native-worklets`, `@shopify/flash-list`, `@tanstack/react-query`, `zod`, `zustand`, `expo-device`, `expo-image`, `@gorhom/bottom-sheet`, `react-dom`, `react-native`, `@react-native-community/datetimepicker`?**
  _High betweenness centrality (0.349) - this node is a cross-community bridge._
- **Why does `FavoritesScreen()` connect `DiscoverScreen.tsx` to `react-native`, `useAppTheme`?**
  _High betweenness centrality (0.318) - this node is a cross-community bridge._
- **What connects `name`, `slug`, `version` to the rest of the system?**
  _212 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `react-native` be split into smaller, more focused modules?**
  _Cohesion score 0.08936170212765958 - nodes in this community are weakly interconnected._
- **Should `InventoryProductScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Should `AddInventoryScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05902980713033314 - nodes in this community are weakly interconnected._