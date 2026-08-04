# Graph Report - .  (2026-08-02)

## Corpus Check
- 135 files · ~100,016 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 539 nodes · 1444 edges · 50 communities (14 shown, 36 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Frontend module 0
- Frontend module 1
- Frontend module 2
- Frontend module 3
- Frontend module 4
- Frontend module 5
- Frontend module 6
- Frontend module 7
- Frontend module 8
- Frontend module 9
- Frontend module 10
- Frontend module 11
- Frontend module 12
- Frontend module 13
- Frontend module 14
- Frontend module 15
- Frontend module 16
- Frontend module 17
- Frontend module 18
- Frontend module 19
- Frontend module 20
- Frontend module 21
- Frontend module 22
- Frontend module 23
- Frontend module 24
- Frontend module 25
- Frontend module 26
- Frontend module 27
- Frontend module 28
- Frontend module 29
- Frontend module 30
- Frontend module 31
- Frontend module 32
- Frontend module 33
- Frontend module 34
- Frontend module 35
- Frontend module 36
- Frontend module 37
- Frontend module 38
- Frontend module 39
- Frontend module 40
- Frontend module 41
- Frontend module 42
- Frontend module 43
- Frontend module 44
- Frontend module 45
- Frontend module 46
- Frontend module 47
- Frontend module 48

## God Nodes (most connected - your core abstractions)
1. `useAppTheme()` - 104 edges
2. `react-native` - 45 edges
3. `AppText()` - 35 edges
4. `spacing` - 33 edges
5. `api()` - 27 edges
6. `expo-router` - 26 edges
7. `useAuthStore` - 25 edges
8. `radius` - 25 edges
9. `react` - 21 edges
10. `Card()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `FavoritesScreen()` --references--> `react`  [EXTRACTED]
  src/features/favorites/screens/FavoritesScreen.tsx → package.json
- `TabsLayout()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/app/(tabs)/_layout.tsx → src/theme/use-app-theme.ts
- `AddTabScreen()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/app/(tabs)/add.tsx → src/theme/use-app-theme.ts
- `Fact()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/features/catalog/screens/ProductDetailScreen.tsx → src/theme/use-app-theme.ts
- `HomeSection()` --calls--> `useAppTheme()`  [EXTRACTED]
  src/features/home/screens/HomeScreen.tsx → src/theme/use-app-theme.ts

## Import Cycles
- None detected.

## Communities (50 total, 36 thin omitted)

### Community 0 - "Frontend module 0"
Cohesion: 0.07
Nodes (54): plugins, expo-image, expo-router, expo-web-browser, jest, react, react-native, AddTabScreen() (+46 more)

### Community 1 - "Frontend module 1"
Cohesion: 0.07
Nodes (51): AppHeader(), styles, AppScreen(), Props, styles, AppText(), EmptyState(), ErrorState() (+43 more)

### Community 2 - "Frontend module 2"
Cohesion: 0.06
Nodes (44): AppButton(), Props, styles, DistributionChart(), formatLabel(), styles, BoxConditionPicker(), boxConditions (+36 more)

### Community 3 - "Frontend module 3"
Cohesion: 0.08
Nodes (40): expo-secure-store, DiscoverRoute(), Favorite, favoritesService, FavoriteType, DiscoverItem, DiscoverScreen(), DiscoverSection (+32 more)

### Community 4 - "Frontend module 4"
Cohesion: 0.04
Nodes (44): eslint, eslint-config-expo, eslint-plugin-testing-library, jest, jest-expo, devDependencies, eslint, eslint-config-expo (+36 more)

### Community 5 - "Frontend module 5"
Cohesion: 0.09
Nodes (25): expo-apple-authentication, Index(), RootLayout(), FormField(), appEnv, environmentSchema, optionalClientId, parsedEnvironment (+17 more)

### Community 6 - "Frontend module 6"
Cohesion: 0.07
Nodes (27): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler (+19 more)

### Community 7 - "Frontend module 7"
Cohesion: 0.16
Nodes (13): useCatalogSearch(), useDebouncedValue(), useInfiniteCatalogSearch(), CatalogScanScreen(), ScanMode, styles, CatalogPhotoIdentification, CatalogSearchFilters (+5 more)

### Community 8 - "Frontend module 8"
Cohesion: 0.18
Nodes (11): SectionHeader(), styles, Fact(), ProductDetailScreen(), styles, getProduct(), PriceChart(), PricePoint (+3 more)

### Community 9 - "Frontend module 9"
Cohesion: 0.16
Nodes (11): Choice(), currencies, languages, MenuRow(), Metric(), money(), ProfileScreen(), styles (+3 more)

### Community 10 - "Frontend module 10"
Cohesion: 0.15
Nodes (12): ./assets/*, expo-env.d.ts, expo/tsconfig.base, .expo/types/**/*.ts, **/*.ts, **/*.tsx, compilerOptions, paths (+4 more)

### Community 11 - "Frontend module 11"
Cohesion: 0.18
Nodes (11): expo-camera, expo-device, expo-image, dependencies, expo-camera, expo-device, expo-image, react-dom (+3 more)

### Community 12 - "Frontend module 12"
Cohesion: 0.22
Nodes (7): exampleDirPath, fs, oldDirs, path, readline, rl, root

## Knowledge Gaps
- **193 isolated node(s):** `name`, `slug`, `version`, `orientation`, `icon` (+188 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Frontend module 11` to `Frontend module 4`, `Frontend module 14`, `Frontend module 15`, `Frontend module 16`, `Frontend module 17`, `Frontend module 18`, `Frontend module 19`, `Frontend module 20`, `Frontend module 21`, `Frontend module 22`, `Frontend module 23`, `Frontend module 24`, `Frontend module 25`, `Frontend module 26`, `Frontend module 27`, `Frontend module 28`, `Frontend module 29`, `Frontend module 30`, `Frontend module 31`, `Frontend module 32`, `Frontend module 33`, `Frontend module 34`, `Frontend module 35`, `Frontend module 36`, `Frontend module 37`, `Frontend module 38`, `Frontend module 39`, `Frontend module 40`, `Frontend module 41`, `Frontend module 42`, `Frontend module 43`, `Frontend module 44`, `Frontend module 45`, `Frontend module 46`, `Frontend module 47`, `Frontend module 48`?**
  _High betweenness centrality (0.387) - this node is a cross-community bridge._
- **Why does `useAppTheme()` connect `Frontend module 1` to `Frontend module 0`, `Frontend module 2`, `Frontend module 5`, `Frontend module 7`, `Frontend module 8`, `Frontend module 9`?**
  _High betweenness centrality (0.360) - this node is a cross-community bridge._
- **Why does `FavoritesScreen()` connect `Frontend module 0` to `Frontend module 1`, `Frontend module 36`?**
  _High betweenness centrality (0.348) - this node is a cross-community bridge._
- **What connects `name`, `slug`, `version` to the rest of the system?**
  _193 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Frontend module 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0694579681921454 - nodes in this community are weakly interconnected._
- **Should `Frontend module 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06964006259780908 - nodes in this community are weakly interconnected._
- **Should `Frontend module 2` be split into smaller, more focused modules?**
  _Cohesion score 0.05632360471070148 - nodes in this community are weakly interconnected._