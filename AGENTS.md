# Lewis Bricks · Reglas para agentes (frontend)

App Expo SDK 58 (React Native, Expo Router) para iOS, Android y web. Dirección visual: **"Archivo"** (marfil `#F5F2EA`, tinta `#202925`, botón principal `primary` en tinta (la lima se probó y se descartó), verde salvia `est` para el estimado propio, ámbar `ext` para lo externo).
Este archivo es obligatorio para cualquier agente o persona que modifique la app. Si una regla no te deja hacer algo, cambia la regla aquí (con motivo) en lugar de saltártela.

## 1. Reglas de oro

1. **Nada hardcodeado.** Todo dato visible (catálogo, precios, usuarios, populares, comunidad) viene del backend (`src/api/hooks.ts`). Prohibido: arreglos de ejemplo, precios inventados, usuarios demo, listas curadas a mano, traducciones de nombres de sets escritas a mano.
2. **Solo componentes del sistema.** Las pantallas se arman con `src/components/ui.tsx` e íconos de `src/components/icons.tsx`. Si falta algo, se agrega ahí como componente reutilizable, documentado en la tabla de la sección 4.
3. **Solo tokens.** Colores: `useTheme().c` (nunca hex en pantallas, salvo las pantallas siempre oscuras de la sección 6). Tipografía: `<T v="…">`. Medidas: `space`, `radius`, `touch`, `layout` de `src/theme/tokens.ts`.
4. **Nada se encima.** Ningún texto se sobrepone a botones, a la barra de estado, al encabezado de una hoja ni a la barra de pestañas. Las reglas de la sección 5 son obligatorias.
5. **Bilingüe: español (México) por defecto e inglés.** Ningún texto visible (ni `accessibilityLabel`, `placeholder`, `hint` o `Alert`) va escrito en la pantalla: todo sale de `src/lib/i18n.ts` (sección 11), incluidos errores de terceros (Apple, Google, red). Tono directo, sin tecnicismos, en ambos idiomas.
6. **Accesibilidad mínima:** área táctil ≥ `MIN_TOUCH` (44 iOS / 48 Android), `accessibilityRole` y `accessibilityLabel` en todo lo pulsable, contraste ≥ 4.5:1, respetar Dynamic Type (los `maxScale` del token) y "Reducir movimiento".
7. **Verificar en simulador iOS** (y Android cuando aplique) antes de dar algo por terminado: con teclado abierto, con textos largos, en claro y oscuro.

## 2. Tokens (`src/theme/tokens.ts`)

| Grupo | Valores clave | Uso |
|---|---|---|
| `palette.light/dark` | `bg`, `surface`, `surface2`, `text`, `text2`, `border`, `selBg/selFg`, `success`, `error`, `warn`, `photoBg`, `codeBg/codeFg` | Siempre vía `useTheme().c` |
| `accents` | ámbar (por defecto), cobalto, ladrillo, grafito | Lo elige el usuario en Perfil. Solo para códigos y detalles, nunca para fondos grandes |
| `type` | display 32 · title 24 · headline 18 · body 16 · callout 15 · caption 13 · label 12 MAYÚS · code mono 14 · price mono 17 · priceLg 26 | Siempre `<T v="…">` |
| Fuentes | Sora (títulos) · IBM Plex Sans (texto) · IBM Plex Mono (códigos y precios) | Cargadas en `app/_layout.tsx` |
| `space` | 4, 8, 12, 16, 20, 24, 32, 40, 56 | Márgenes de pantalla: 16. Separación entre tarjetas: 12. Entre secciones: 22 |
| `radius` | código 6 · miniatura 10 · control 12 · campo 14 · tarjeta 16 · hoja 28 | — |
| `touch` | iOS 44 · Android 48 · botón principal 52 | — |
| `motion` | press 120 ms (escala 0.97) · select 180 · focus 220 · sheet 300 | Con "Reducir movimiento" se apaga |

## 3. Navegación

- **4 pestañas fijas**: Colección (primera, `index.tsx`, ruta `/`) · Explorar (`explorar.tsx`) · Comunidad · Perfil (`app/(tabs)/_layout.tsx`). No agregar pestañas.
- **Explorar**: dos secciones separadas, "Populares" (solo si 3+ personas tienen lo mismo) y "Novedades del catálogo". Nunca mezclarlas en una lista.
- **Colección**: buscador y filtros rápidos (chips Todo · Sets · Minifiguras · Piezas · Vendidos) fijos arriba, fuera del scroll. Al buscar se ocultan título y totales para que los resultados queden visibles sobre el teclado. Al buscar también salen las minifiguras que vienen dentro de tus sets.
- **Editar un ejemplar**: `registrar/[id]?cid=…` reutiliza el formulario de registro precargado (PATCH). En la ficha (`copy/[cid]`): "Lo abrí y lo armé" (sellado → armado y usado), Editar, "Lo vendí" (hoja `vender/[cid]`, precio opcional), Eliminar con confirmación (`confirmAction`). Lo vendido sale de totales y queda en el chip Vendidos; se puede regresar a la colección.
- **Barra de pestañas igual en iOS y Android**: cápsula flotante (márgenes de 18, radio 32) y la pestaña activa como pastilla. iOS 26 usa Liquid Glass del sistema; Android usa vidrio esmerilado propio con sombra (`elevation`), porque Expo 58 no trae Liquid Glass en Android (`expo-glass-effect` es solo iOS). No vuelvas a la barra cuadrada de Material en Android.
- **Login sin scroll** en iPhone: ícono 60, título `title`, `Field tight`. Si agregas algo al login, verifica que siga cabiendo.
- **Eliminar cuenta** (Perfil → Cuenta): obligatorio por las tiendas. Confirmación en `ConfirmModal` (nunca un aviso al final de la pantalla). `DELETE /me` borra la cuenta y en cascada colección, publicaciones e identidades; luego cierra sesión.
- **Bienvenida** (`app/bienvenida.tsx`, siempre oscura): la primera vez que alguien entra o se registra (`settings.onboarded = false`) elige idioma (es/en) y moneda (MXN/USD). `Gate` en `app/_layout.tsx` la muestra y no deja seguir hasta guardar. Sus textos cambian al idioma que se va eligiendo (`tr(idioma, clave)`); al guardar, toda la app cambia de idioma.
- **Pantallas de detalle** (stack): `item/[id]`, `copy/[cid]`, `user/[username]`, `admin`, `recuperar`. Llevan `IconBtn name="back"` arriba a la izquierda.
- **Hojas** (`presentation: 'formSheet'`, alto `SHEET_DETENT`): `registrar/[id]`, `filtros`, `publicar`, `editar-perfil`. Se declaran en `app/_layout.tsx` con el objeto `sheet`.
- **Cámara**: `fullScreenModal`, siempre oscura. Permite tomar foto o elegir de la galería (`expo-image-picker`). Toda foto se reduce a 1024 px JPG antes de enviarla y se identifica en el backend (`/recognize`). La app nunca llama a OpenAI ni guarda llaves.
- **Barra de estado**: se controla con `statusBarStyle` en las opciones del Stack (no con `<StatusBar>` suelto).

## 4. Componentes (`src/components/ui.tsx`)

| Componente | Para qué | Notas |
|---|---|---|
| `Screen` | Contenedor de pantalla con scroll | Agrega margen superior seguro, fondo bajo la barra de estado y espacio para la barra de pestañas. `tabs={false}` en pantallas de detalle |
| `T` | Todo texto | `v` = estilo tipográfico; `lines` para truncar |
| `Btn` | Botón (`primary`, `secondary`, `ghost`, `danger`) | Alto 52. Lleva `loading` y `disabled` |
| `IconBtn` | Botón de ícono (cerrar, volver) | 44×44 mínimo |
| `Chip` / `CheckChip` | Filtro o selección múltiple | El texto se ajusta a varias líneas, nunca se sale del borde |
| `Segmented` | 2 a 3 opciones excluyentes | Indicador deslizante animado |
| `ViewToggle` | Cuadrícula / lista | Indicador deslizante animado |
| `ChoiceGroup` | Pregunta obligatoria con opciones grandes | Se usa en el registro de ejemplar |
| `TypeTile` | Contador que filtra (Sets/Minifiguras/Piezas) | — |
| `SearchField` | Buscador (con botón de cámara opcional) | — |
| `Field` | Campo de texto | `secure` agrega el ojito para mostrar u ocultar. Dentro de `FormScrollView` se desplaza solo para quedar sobre el teclado |
| `FormScrollView` | ScrollView de formularios y hojas | **Obligatorio** en cualquier hoja o pantalla con `Field` |
| `SheetKeyboard` + `SheetFooter` | Estructura de hoja con campos | `SheetFooter` lleva el botón principal y se oculta mientras se escribe |
| `Photo` | Imagen de catálogo | Fondo neutro, retícula, placeholder si la imagen falla. `code` muestra la etiqueta del código |
| `CatalogTile` | Tarjeta compacta de catálogo (cuadrícula de 2) | Botón + para registrar; "ya lo tienes" |
| `GridTile` / `InventoryRow` | Ejemplar en cuadrícula / lista | `hideCode` cuando el código ya aparece abajo |
| `Row` / `Group` / `SwitchRow` | Filas de ajustes | El valor de la derecha se ajusta (máx. 42 %) y nunca pisa la etiqueta |
| `Glass` | Superficie de vidrio | Solo navegación y elementos flotantes |
| `Empty` / `ErrorBox` / `Loading` | Estados vacío / error / carga | Toda pantalla con datos remotos debe cubrir los tres |
| `ValueStat` | Tarjeta de total en Colección | Valor de lanzamiento y Lo que pagaste, con cuánto cubre ("1 de 2 sets") |
| `PriceReference` | Valor de referencia del detalle | BrickLink, estimación nuevo/usado con rango, lanzamiento convertido, aviso, fecha y fuentes |
| `FadeSwap` | Fundido al cambiar filtro, pestaña o vista | `swapKey` = estado que cambia |
| `MoneyField` | Importes (pagado, venta) | Teclado numérico; solo dígitos y un punto (2 decimales); separador de miles; símbolo y código de la moneda del usuario. Valor crudo con `cleanMoney`/`formatMoneyInput`. Nunca un `Field` libre para dinero |
| `ConfirmModal` | Modal centrado para confirmar algo que no se deshace (eliminar cuenta) | `destructive`, `loading`, `error`. Igual en iOS, Android y web |
| `MonthField` / `monthLabel()` | Mes y año (fecha de compra) | Botón que abre una hoja inferior con año ‹ › y 12 meses; sin meses futuros; "No lo sé" = null. Nunca un campo de texto para fechas |
| `confirmAction()` | Confirmar acciones destructivas o importantes | `Alert` nativo; en web `window.confirm` (Alert con botones no hace nada en web) |
| `animateLayout()` | Anima el reacomodo de tarjetas | Llamarlo justo antes de cambiar un filtro (el store `useCol` ya lo hace) |

## 5. Reglas anti-encimado (obligatorias)

1. **Hojas (formSheet):** encabezado con `backgroundColor: c.surface` y `zIndex: 2`. El cuerpo va en `<View style={{ flex: 1, overflow: 'hidden' }}><FormScrollView …>`. **No uses `collapsable={false}`** en encabezado ni pie: rompe el layout de react-native-screens.
2. **Teclado en hojas:** no uses `KeyboardAvoidingView` con offsets en iOS (la hoja crece al abrir el teclado). Usa `SheetKeyboard` + `FormScrollView` + `SheetFooter`.
3. **Teclado en pantallas completas:** `Screen` y los ScrollView de login y recuperar llevan `automaticallyAdjustKeyboardInsets`.
4. **Barra de estado:** las pantallas con scroll llevan un fondo bajo la barra de estado (`Screen` ya lo trae; en pantallas propias, replícalo).
5. **Barra de pestañas:** el contenido de las pestañas termina con `paddingBottom` ≥ 110 + safe area (`Screen` ya lo hace). Lo que vaya al final de una pestaña (confirmaciones, avisos) nunca debe quedar bajo la barra; para confirmar acciones destructivas usa `Alert.alert` nativo.
6. **Textos largos:** todo texto junto a un botón o valor lleva `flexShrink: 1` o `lines`. Prueba con nombres reales largos de Rebrickable.
7. **Insignias sobre fotos:** no se enciman con la retícula ni entre sí (`Photo` ya oculta la esquina cuando hay código; `CatalogTile` usa `showReticle={false}`).
8. **Superposición intencional prohibida** en miniaturas (nada de apilar con márgenes negativos): usa `gap`.

## 6. Pantallas siempre oscuras

`login`, `recuperar`, `camara` y `bienvenida` se envuelven en `<ThemeProvider pref="dark" accent="ambar">` para que **todos** los componentes usen la paleta oscura. No sobrescribas el `backgroundColor` de un `Btn` a mano: eso deja texto blanco sobre blanco.

## 7. Movimiento

- Cambios de filtro o vista: `animateLayout()` + `FadeSwap` con la clave del estado.
- Segmentados: indicador con resorte (ya incluido).
- Pulsar: escala 0.97. Todo respeta "Reducir movimiento" (`AccessibilityInfo`).
- No agregar librerías de animación nativas sin reconstruir la app (Reanimated no está instalado).

## 8. Formularios y cuentas

- Contraseñas: siempre `Field secure` (trae el ojito). Mínimo 8 caracteres.
- Código de verificación: exactamente 6 dígitos (`keyboardType="number-pad"`, `maxLength={6}`, se filtran no dígitos y se muestra el contador). El backend también lo valida.
- Apple y Google: errores nativos traducidos (`src/api/social.ts`).
- No crear contraseñas locales, cuentas demo ni atajos de login.

## 9. Datos y API

- Todo pasa por `src/api/client.ts` + hooks de TanStack Query en `src/api/hooks.ts`.
- Precios: los da el backend ya convertidos a la moneda del usuario (MXN o USD, ajuste en Perfil; `client.ts` manda `X-Currency`). Fuente: BrickLink si hay llaves; el catálogo propio de estimaciones con IA está apagado por defecto (riesgo legal). Sin fuente, la app muestra "Sin valor de referencia" y en Perfil "Fuente de precios: Ninguna por ahora".
- **Estimado propio de Lewis Bricks** (`estimate` en el detalle, `source: 'estimado_propio'` en la valuación): referencia mensual del equipo (o lanzamiento) + lo que pagaron y vendieron los usuarios, lo reciente pesa más. Se muestra en `OwnValueCards` (dentro de `PriceReference`): dos tarjetas **Nuevo / Usado** con valor y base ("Referencia de nov 2026", "Precio de lanzamiento", "+ n coleccionistas"), "Sin dato aún" si falta; lanzamiento en una sola línea; aviso `EstimateInfo`: una línea siempre visible ("no es precio oficial") que se despliega con cómo se calcula y las fuentes. "Pertenece a" ahora dice "Viene en este set" / "Viene en estos N sets". Sin enlaces a BrickLink ni BrickEconomy. Ejemplar (`app/copy/[cid].tsx`): tarjeta con `KV bare` (sin doble línea), importes en una línea ("$2,400 MXN", `Price` sin salto), y sección "Valor de referencia" con `PriceReference mine={condición}` que marca "Tu ejemplar" en Nuevo o Usado. Artículo: "La tienes en tus sets" con `LinkRow` (miniatura + flecha), accesorios como etiquetas, "Pertenece a" (`FigureSets`) con tarjetas con imagen. `MonthField`: Modal con `animationType="none"`; el fondo hace fundido y solo la hoja sube (Animated). El mes actual se calcula en hora local (`ym()` en ui.tsx), no UTC. Colección: encabezado solo con "Tu colección vale hoy (es un estimado)", el monto y una flecha; al tocarlo abre `BottomSheet` (ui.tsx) con lo que pagaste, precio en tienda al salir, la diferencia (solo si todos tienen precio pagado) y la nota mensual. Debajo sigue el selector Todo / Temas. `BottomSheet`: hoja reutilizable (fundido del fondo + la hoja sube). Escaneo → registrar: la cámara pasa `from: 'camara'` (y `setId`); al guardar, el botón secundario dice "Seguir escaneando" y regresa a la cámara en vez de ir a Colección. Al registrar se pide "¿Cuándo lo compraste?" con `MonthField`: por defecto el mes actual (al editar, el guardado o el de registro).
- **Las tres cifras** (`ValueSummary` en `src/components/Value.tsx`, en `copy/[cid]`): Pagaste (blanco) · Estimado Lewis Bricks (salvia, con fecha; "Sin datos" o "solo precio de lanzamiento" sin inventar cifra) · Precio de lanzamiento (gris) + botón "Ver anuncios en eBay ↗". `EstimateHistory`: línea del historial propio si hay 2 meses o más.
- **eBay en la ficha** (`EbayStrip` en `Value.tsx`, en `copy/[cid]` e `item/[id]`): tarjeta aparte con eyebrow ámbar "FUENTE EXTERNA · EBAY" y miniaturas deslizables (foto, precio anunciado + moneda original, envío a México con ícono); tocar abre el anuncio en el navegador. Se consulta al abrir la ficha, no se guarda; estados: cargando, eBay no responde, sin anuncios. Nunca dentro de `ValueSummary`.
- **eBay pantalla completa** (`app/ebay/[id].tsx`, hoy sin enlace desde la ficha): precio anunciado en su moneda original, envío a México (confirmado / sin envío / no verificado, con ícono y texto), "Abrir anuncio ↗" en el navegador del sistema, hora de consulta y "Actualizar". Estados: cargando, error ("eBay no responde"), sin anuncios y "ya no disponible" (los que desaparecen al actualizar). `useEbay` con `gcTime: 0`: no se guarda. Nunca mezclar con la estimación, la gráfica o el total.
- **Toda estimación lleva el aviso de que no es oficial** (clave `price.estimateNotice` / `estimateNotice()`, "Valuación estimada", "Estimado, no oficial"). En el detalle se usa `PriceReference` (rango, fecha y fuentes). Nunca muestres una estimación sin su aviso.
- Formato de dinero: `mxn()` (usa la moneda elegida). No uses `Intl` con `currencyDisplay`: Hermes lo ignora.
- Aviso legal de BrickLink en Perfil: es obligatorio **solo cuando el servidor usa BrickLink** (`useServerInfo().data.bricklink`). No lo muestres si no hay llaves: diría algo falso.
- `EXPO_PUBLIC_*` es público: nunca pongas llaves secretas en el frontend.

## 10. Marca e ícono

- Ícono: las iniciales **LB** hechas con bloques vistos desde arriba (L ámbar, B papel, fondo tinta). Fuente: `design/brand/brand.py`.
- Regenerar: `cd design/brand && python3 brand.py svg && ./render.sh`, copiar `png/` a `assets/` y reconstruir la app nativa (el ícono de inicio solo cambia con un build).
- Prohibido usar el nombre o logotipo de LEGO, el rojo de su marca, la silueta de minifigura o letras en los studs.
- La palabra LEGO no aparece en la interfaz: el aviso legal es neutro ("App independiente. No está afiliada… a los fabricantes"). Única excepción: el aviso literal de BrickLink, y solo si el servidor usa BrickLink.

## 11. Idiomas (`src/lib/i18n.ts`)

- Idiomas: `es` (México, por defecto) y `en` (EE. UU.). El idioma es `settings.language`; `Themed` en `app/_layout.tsx` lo fija con `setLanguage()` y `LangContext` antes de pintar (igual que la moneda). Sin sesión se usa el último idioma (español al abrir la app).
- **En componentes:** `const { t, lang, locale } = useT();` y `t('clave', { var })`. Así la pantalla se vuelve a pintar al cambiar de idioma en Perfil.
- **Fuera de componentes** (formatos, errores de `client.ts`/`social.ts`): `t()` importada de `@/lib/i18n`.
- **Agregar un texto:** crea la clave en `es` (con el texto exacto en español) y la misma en `en`. TypeScript marca error si falta en inglés. Claves con prefijo de pantalla (`col.`, `prof.`, `cam.`…) o `common.` si se repite. Variables con `{nombre}`; plurales con dos claves (`…1` / `…N`).
- Estados del ejemplar: `lbl('nuevo' | 'armado' | 'sin revisar' | 'fig.completo'…)`; tipo: `typeLabel(type)`. Los valores guardados siguen en español (`'nuevo'`, `'sin revisar'`): son datos, no textos.
- Nombres del catálogo: `displayName(item)` (español usa `nameEs` si existe; inglés, el nombre original). `isTranslatedName(item)` decide si se muestra el original debajo. Nunca traduzcas nombres de sets a mano (regla 1).
- Fechas y números: `toLocaleDateString(locale())` / `toLocaleString(locale())` (`es-MX` o `en-US`). Dinero: siempre `mxn()`.
- Textos legales literales (aviso de BrickLink) no se traducen.
- **Pendiente:** los mensajes de error que manda el backend (`bricks-backend`, campo `error`, y el `message` de `/auth/password/forgot`) siguen en español.

## 12. Comandos

```bash
npm install
npx expo start                          # Metro
npx tsc --noEmit                        # Debe quedar sin errores antes de cada commit
LANG=en_US.UTF-8 npx expo run:ios       # Build nativa (pods requieren UTF-8)
```

Todo cambio debe pasar `npx tsc --noEmit`, una revisión en el simulador y una revisión humana y de seguridad antes de producción.

Antes de gastar una compilación EAS con cambios de escaneo, ejecutar el recorrido local con la foto pública de Ellie tanto en Minifigura como en Set. Usar la base de QA con el catálogo importado, la sesión del simulador y el flujo `.maestro/scan-gallery.yaml` con `ITEM_ID=fig-013875`. Si la pantalla muestra «Sin coincidencias», corregir y repetir antes de compilar. Registrar por separado la prueba del disparo físico en iPhone y la prueba desde la galería.
