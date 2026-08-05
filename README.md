# Bricks Mobile

Aplicacion Expo para administrar colecciones de sets y minifiguras. Consume exclusivamente la API propia de Bricks; ninguna credencial de catalogo, precios, noticias o marketplaces se incluye en el cliente.

## Stack

- Expo 57, React Native 0.86 y TypeScript
- Expo Router con navegación inferior propia: Inicio, Inventario, agregar,
  Favoritos y Perfil
- TanStack Query para estado remoto y Zustand para estado local
- React Hook Form + Zod
- SecureStore para access y refresh tokens
- Expo Auth Session (Google) y Apple Authentication
- FlashList, Expo Image, Image Picker y Web Browser

## Requisitos

- Node.js 24 (`nvm use`)
- Xcode para iOS y Android Studio para Android
- API Bricks en ejecucion
- IDs OAuth de Google para cada plataforma
- Bundle/package registrados para Sign in with Apple y Google

## Configuracion

```bash
nvm use
npm install
cp .env.example .env
```

Variables:

```env
EXPO_PUBLIC_API_URL=http://localhost:3333/api/v1
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
```

Para un telefono fisico, `localhost` debe reemplazarse por una URL accesible desde el dispositivo. Los IDs OAuth deben coincidir con `com.marcodelgadom04.bricks`. Apple solo se muestra en iOS.

## Ejecucion

```bash
npm start
npm run ios
npm run android
npm run web
```

El flujo OAuth nativo y SecureStore requieren un development build para una prueba equivalente a produccion. Expo Go no cubre todas las capacidades nativas.

## Funciones implementadas

- Registro e inicio de sesion con Google y Apple
- Persistencia segura, refresh automatico, cierre y revocacion de sesiones
- Inicio con resumen real, ofertas, tendencias, lanzamientos y noticias
- Busqueda local/remota paginada con historial, debounce y cancelacion
- Entrada central para buscar el catálogo, leer UPC/EAN de una caja o tomar una
  foto de una minifigura o set antes de agregarlo al inventario
- Detalle de set o minifigura, valuaciones, historial, ofertas y fuentes
- Inventario agrupado por producto y unidades fisicas independientes
- Analisis de inversion frente a valor actual y distribuciones por tipo, condicion y tema
- Condicion, caja, manual, precio, moneda, ubicacion, notas y fotos propias
- Duplicado, edicion, eliminacion y exportacion de inventario
- Favoritos para productos, ofertas y noticias
- Perfil, preferencias, sesiones, privacidad y eliminacion definitiva
- Preferencias de alertas para cambios de valor, ofertas, retiros y lanzamientos
- Estados de carga, vacio, error, reintento, offline y datos desactualizados
- Modo claro, oscuro y sistema con accesibilidad tactil y semantica

Los proveedores sin credenciales no se sustituyen con datos falsos. La interfaz muestra estados vacios, fuente no disponible o enlaces externos seguros proporcionados por el backend.

## Calidad

```bash
npm run typecheck
npm run lint
npm test
npx expo-doctor
npm audit --omit=dev
npx expo export --platform web
```

## Builds

### Builds con EAS

```bash
# Build para iOS
eas login --sso

eas build -p ios
eas build --platform ios --profile production
eas build --platform ios --profile preview
## Ambiente beta
eas build --platform ios --profile production --auto-submit

# Subir
eas submit -p ios
eas submit --platform ios --profile production --latest

# Build para Android
eas build -p android
eas build --platform android --profile production
eas build --platform android --profile preview

# Build para ambas plataformas
npx eas build --platform all

open ios/LewisBricks.xcworkspace
```
