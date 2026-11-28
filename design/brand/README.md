# Lewis Bricks · Marca

## Icono
Concepto: las iniciales **LB** construidas con bloques vistos desde arriba. La L va en ámbar (el acento de la app) y la B en papel, sobre tinta. Son bloques genéricos de construcción: sin el nombre LEGO, sin logotipo, sin minifigura y sin letras en los studs.

| Archivo (`png/`) | Uso | Tamaño |
|---|---|---|
| `icon.png` | iOS y general (fondo tinta) | 1024, sin alfa |
| `icon-light.png` | Variante clara (marketing, web) | 1024 |
| `icon-tinted.png` | iOS 18+ variante teñida (silueta) | 1024 |
| `adaptive-icon.png` | Android, primer plano adaptativo (zona segura 66 %) | 1024, con alfa |
| `adaptive-background.png` | Android, fondo adaptativo | 1024 |
| `monochrome-icon.png` | Android 13+ icono temático | 1024, con alfa |
| `splash-icon.png` | Pantalla de inicio | 1024, con alfa |
| `favicon.png` | Web | 48 |
| `lockup-*.png`, `wordmark-*.png` | Logotipo con icono / solo letras | — |

Las fuentes vectoriales están en `svg/`. Regenerar: `python3 brand.py svg && ./render.sh` (Chrome sin interfaz). Después copia `png/` a `bricks-frontend/assets/`.

### Expo (app.json)
```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "ios": { "icon": "./assets/icon.png" },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundImage": "./assets/adaptive-background.png",
        "monochromeImage": "./assets/monochrome-icon.png"
      }
    },
    "plugins": [["expo-splash-screen", { "image": "./assets/splash-icon.png", "imageWidth": 200, "backgroundColor": "#15181B" }]],
    "web": { "favicon": "./assets/favicon.png" }
  }
}
```
**Icono Liquid Glass de iOS 26:** Apple lo arma con Icon Composer en capas. Importa en Icon Composer `svg/adaptive-background.svg` como fondo y las capas de `svg/icon.svg` (retícula y ladrillo) como primer plano, y exporta un `.icon`. Verifica en la documentación de SDK 58 cómo referenciar el `.icon` en `app.json`.

## Logotipo
Letras propias dibujadas con trazo de 16 sobre una altura de 100, con terminales rectas y uniones redondeadas. "BRICKS" va dentro de la retícula ámbar. No es una fuente instalable: es un dibujo vectorial (`wordmark-*.svg`).

## Colores de marca
- Tinta `#15181B`
- Papel `#ECEDEA`
- Ámbar sobre oscuro `#FF8A4C`
- Ámbar sobre claro `#B83F0B`

El resto de tokens está en `../tokens.ts`.

## Uso de marcas de terceros
No usar "LEGO" en el nombre, el icono ni el dominio. En la tienda y en "Acerca de", incluir: "LEGO® es una marca del Grupo LEGO, que no patrocina, autoriza ni respalda esta app." Validar con un abogado de propiedad intelectual antes de publicar.
