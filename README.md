# Lewis Bricks · App v2

App Expo SDK 58 (React Native 0.88, Expo Router) para iOS, Android y web. Implementa el sistema de diseño aprobado ("Instrumento óptico").

## Lo que hace
- **Explorar**: buscador por nombre o código, filtros Sets/Minifiguras/Piezas, cuadrícula de 2 columnas con alta rápida y cámara a la derecha.
- **Cámara**: identifica sets o minifiguras con Brickognize (vía backend), muestra candidatos y abre el registro. Contempla permiso denegado, cámara no disponible y sin coincidencias.
- **Registrar ejemplar** (sheet nativo):
  - Set: condición, si está armado, integridad (+ faltantes), caja, instructivo y **qué minifiguras del set vienen** (lista real con foto).
  - Minifigura: accesorios que tiene, set de origen y detalles.
  - Pieza: cantidad.
  - Al guardar, ofrece compartir en la comunidad.
- **Mi colección**:
  - Pastilla Privada/Pública.
  - Selector Todo/Temas (carpetas con collage).
  - Tarjetas de tipo que filtran.
  - Una fila con buscar, filtrar/ordenar y cuadrícula/lista.
- **Comunidad**: coleccionistas con contadores reales y su vitrina pública, más publicaciones.
- **Perfil**: editar, ver como público, privacidad, tema Sistema/Claro/Oscuro, color de acento, notificaciones, exportar CSV, cerrar sesión y eliminar cuenta.

## Vidrio
- **iOS 26+**: barra de pestañas flotante y botones sobre portada con `GlassView` (Liquid Glass real).
- **Android y web**: vidrio propio (superficie translúcida, borde de luz y desenfoque en web).
- **Reducir transparencia**: superficie opaca con el mismo contraste.

## Arranque
```bash
npm install
cp .env.example .env.local      # EXPO_PUBLIC_API_URL del backend
npx expo start                  # i = iOS, a = Android, w = web
npx expo run:ios                # build nativo (Xcode)
npx expo run:android            # build nativo (Android Studio)
npm run typecheck
```
En un teléfono físico, `EXPO_PUBLIC_API_URL` debe usar la IP de tu computadora, no `localhost`.

## Estructura
```
app/(tabs)/        index (Explorar) · coleccion · comunidad · perfil
app/item/[id]      ficha de catálogo        app/copy/[cid]   ficha de mi ejemplar
app/user/[u]       perfil público           app/camara       cámara (fullScreenModal)
app/registrar/[id] · filtros · publicar · editar-perfil   (formSheet)
src/theme          tokens + ThemeProvider (tema y acento desde el servidor)
src/components     ui.tsx (biblioteca) · icons.tsx (37 iconos)
src/api            cliente, tipos y hooks (TanStack Query)
```
Icono, splash e iconos adaptativos en `assets/`, generados desde `lewis-bricks-prototipo/diseno/marca`.

> Requiere revisión humana y pruebas en dispositivos reales antes de publicar en tiendas.
