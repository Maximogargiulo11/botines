# Botines Alta Gama: home 3D con scroll — prompt de construcción

Rediseñá el inicio (`/`) de **botinesaltagamacba.com**, la tienda online de botines de fútbol de alta gama de Córdoba, Argentina. La página abre con una historia a pantalla completa en la que **un único botín es el protagonista** y su movimiento lo controla el scroll.

- **Al cargar:** el botín flota de perfil sobre negro y una luz lo recorre de punta a talón.
- **Al bajar:**
  1. El botín gira y muestra la suela y los tapones.
  2. Se abre en capas flotantes, y cuatro etiquetas se dibujan con líneas guía.
  3. Las capas se vuelven a cerrar.
- **Al final:** el botín se achica y aterriza en el centro de una vidriera con cuatro botines reales del catálogo, con nombre, precio y link a la ficha.
- **Al subir** todo se revierte.

Después de la historia sigue la tienda de siempre (novedades y botines en stock), con las mejoras de la sección 9. El carrito, el checkout, el admin y todas las URLs siguen funcionando igual.

El efecto 3D es un **video pre-renderizado, exportado como secuencia de imágenes y dibujado en un canvas**. No uses Three.js ni un modelo GLB: el realismo de los materiales es lo que vende el producto.

---

## 1. El proyecto

Trabajá sobre este repo, no crees uno nuevo. Leé primero `index.html`, `app.jsx`, `screens/HomeScreen.jsx`, `components/Cards.jsx`, `components/Navbar.jsx`, `components/SubscribePopup.jsx`, `colors_and_type.css`, `styles.css` y `vercel.json`.

| Dato | Consecuencia |
|---|---|
| React 18 por UMD y Babel en el navegador, sin bundler | Los componentes nuevos son `.jsx` cargados con `<script type="text/babel" src="…?v=N">` en `index.html`. No hay `import`; se exponen con `Object.assign(window, { … })`. |
| Todos los scripts comparten el ámbito global | Encerrá el archivo nuevo en una función autoejecutable para no pisar nombres. |
| Los archivos se versionan con `?v=N` | Subí el número de cada `.jsx` y `.css` que toques. |
| `data.js` y `assets/` los escribe el panel admin | **No edites `data.js` a mano** ni guardes ahí nada del hero. |
| `ignoreCommand` de `vercel.json` cancela el deploy si el último commit solo toca `assets/` | Los archivos del hero van en una carpeta nueva, `/hero3d/`. |
| El rewrite final devuelve `index.html` con estado 200 para archivos que no existen | Un frame faltante llega como HTML, no como 404. Validá que el `content-type` empiece con `image/`. |
| `vercel.json` solo da caché larga a `/assets/` | Agregá la misma regla para `/hero3d/(.*)`. Si regenerás frames, usá una carpeta nueva (`/hero3d/v2/`). |

El componente nuevo es `components/Hero3D.jsx`, con sus estilos en `hero3d.css` (prefijo `bag-h3d-`). Se monta en `HomeScreen` solo cuando `variant === 'inicio'`.

## 2. Fase A: crear las imágenes y los videos

Hacé esta fase primero. Si tenés herramientas de generación conectadas (Higgsfield u otra), usalas: antes de gastar créditos decime el costo estimado y esperá mi OK, y mostrame los tres fotogramas clave antes de generar los videos. **Si no podés generar, pedime los archivos.** No los reemplaces por formas geométricas, un emoji ni una foto estática disfrazada de 3D.

**Diseño del botín, idéntico en todas las tomas.** No lleva marca: la tienda vende Nike, Adidas y Puma, y la IA suele deformar los logos.

> Unbranded elite football boot, single right boot, low-cut. Matte black engineered-knit upper with fine embossed ridges, glossy pearl-white accents on the heel counter and along the sole edge, white laces, translucent smoke-grey soleplate with a visible carbon-fibre plate, bladed firm-ground studs with white tips. No logos, no text, no stripes, no swoosh, no brand marks.

**Escenario, idéntico en todas las tomas:**

> Floating in an empty pure near-black studio, flat uniform background colour #0a0a0a, no floor, no shadow on background, no smoke, no particles. Cool white rim light from behind left, soft large key light from upper right. Photorealistic product photography, 85mm lens, tack sharp, 16:9. The whole boot stays inside the central 65% of the frame.

### Fotogramas clave (16:9, 1920 px de ancho o más)

| Id | Prompt (sumar diseño + escenario) |
|---|---|
| **K1, perfil** | `Exact side profile, toe pointing left, boot horizontal, filling 60% of the frame width.` |
| **K2, tres cuartos** | Con K1 como referencia: `Same boot, three-quarter view, toe pointing down-left, tilted 35 degrees so the full outsole and every stud are clearly visible.` |
| **K3, capas** | Con K2 como referencia: `Same boot and same camera angle, exploded product view. Four parts float separated in a vertical stack, evenly spaced, aligned on one axis, from top to bottom: complete upper with laces, thin cushioned insole, translucent soleplate with carbon-fibre plate, set of bladed studs. Nothing else in frame.` |

Rechazá y regenerá una imagen si cambia el diseño del botín, aparece un logo o texto, falta una de las cuatro partes o algo toca el borde.

### Videos (16:9, 1080p, 5 s, sin audio, cámara fija)

| Id | Inicio → fin | Prompt |
|---|---|---|
| **Clip 1, giro** | K1 → K2 | `The boot rotates slowly and smoothly in place from side profile to three-quarter view, revealing the outsole and studs. Constant speed, locked camera, the boot does not deform or change design. Plain black background throughout, no cuts.` |
| **Clip 2, capas** | último fotograma del clip 1 → K3 | `The boot separates cleanly into four floating layers along one axis: upper, insole, soleplate, studs. Each part moves in a straight line and stops. Rigid parts, no morphing, locked camera, plain black background, no cuts.` |

- Usá un modelo que acepte imagen inicial **y** final.
- El clip 2 arranca del **último fotograma real** del clip 1, extraído con ffmpeg, para que no haya salto.
- **No generes un tercer clip.** El cierre de las capas es el clip 2 al revés.

### Exportación

| Versión | Tamaño | Fotogramas | Peso total máximo |
|---|---|---|---|
| Escritorio, `/hero3d/v1/d/` | 1600 × 900 WebP | 70 por clip (140) | 6 MB |
| Celular, `/hero3d/v1/m/` | 960 × 540 WebP | 40 por clip (80) | 2 MB |

- Tomá fotogramas repartidos en toda la duración, primero y último incluidos. Nombres: `c1-000.webp`, `c2-000.webp`, etc.
- Medí el color del fondo en las cuatro esquinas de varios fotogramas y corregí niveles hasta que quede en `#0a0a0a` (±2 por canal).
- Guardá K1 como `poster.webp` en cada versión, tomado del **primer fotograma del clip 1**.
- Escribí `/hero3d/v1/manifest.json` con: cantidad de fotogramas por clip; el rectángulo que ocupa el botín en el primer fotograma del clip 1, el último del clip 1 y el último del clip 2; y los cuatro puntos de anclaje de las etiquetas, **medidos sobre el último fotograma del clip 2**. Todo como fracción de 0 a 1 del cuadro.

### Recortes para la vidriera

Las fotos del catálogo traen un fondo gris claro pegado. Quitales el fondo a estas cuatro y guardalas como `/hero3d/v1/lineup/<id>.webp`, 700 px, transparentes. No cambies nada del producto.

| Ruta en el catálogo | Id | Producto | Foto original |
|---|---|---|---|
| `nike/mercurial` | `z00xeuu` | Nike Mercurial Vapor 17 Elite FG, rojo | `assets/1785023845244-IMG_2630.webp` |
| `adidas/f50` | `1pfedu7` | Adidas F50 Hyperfast Elite FG, negro / azul | `assets/1785024750009-IMG_2217.webp` |
| `adidas/predator` | `qqknisf` | Adidas Predator Elite FT FG, negro / rojo / blanco | `assets/1783360467925-IMG_1542.webp` |
| `puma/ultra` | `phb4i4p` | Puma Ultra 6 Ultimate FG, rosa / naranja / violeta | `assets/1781803569443-IMG_1384.webp` |

En el código guardá solo la ruta, el id y el recorte. **Nombre y precio se leen siempre de `BAG_DATA.products`**, con `formatPrice`. Si un producto ya no existe, no se muestra y los demás se reacomodan.

## 3. Identidad visual

Mantené la marca actual: negro, blanco, ángulos rectos, tipografía condensada. Usá los tokens existentes.

| Uso | Token / valor |
|---|---|
| Fondo de página, canvas y video | `--bag-bg`, `#0a0a0a` |
| Texto y líneas guía | `--bag-fg`, `#ffffff` |
| Texto secundario | `#b5b5b5` (el gris `#888` queda justo sobre el video) |
| Acento | `--bag-accent` (hoy blanco; el admin puede cambiarlo) y `--bag-accent-fg` |
| Títulos | `var(--bag-font-serif)`, que hoy es **Bebas Neue** local. Peso 400, mayúsculas, interlineado .95, tracking .01em |
| Cuerpo y botones | `var(--bag-font-sans)`, Inter |

- Bebas Neue tiene un solo peso. Hoy los títulos piden 700/800 y el navegador inventa una negrita borrosa: usá `font-weight: 400` en todos los títulos cuando la fuente activa sea Bebas.
- Botones: reutilizá `.bag-btn` y `.bag-btn--ghost`.
- Los colores vivos los ponen los botines de la vidriera. No agregues degradados, brillos neón, partículas ni fondos de estadio.

## 4. Estructura y scroll

- `#bag-h3d-story` mide `S + 5·S` de alto en escritorio y `S + 4·S` en celular (S = alto del escenario).
- Adentro, `#bag-h3d-stage` es `position: sticky; top: var(--nav-h); height: calc(100svh - var(--nav-h)); overflow: hidden`. Medí `--nav-h` con un `ResizeObserver` sobre `.bag-nav`. La barra de beneficios se va con el scroll, como ahora.
- En celular, recalculá S solo cuando cambia el ancho o la orientación, no cuando se esconde la barra del navegador.
- **Progreso:** `s` va de 0, cuando la historia llega al borde inferior del nav, a 1, cuando se suelta el escenario.
- **Suavizado:** cada fotograma, `sSuave += (s − sSuave) · (1 − exp(−dt / 0.09))`. No agregues una librería de smooth scroll: interfiere con el carrito, los modales y el `scrollTo` del router. Al montar, `sSuave = s`, sin animar.
- El bucle `requestAnimationFrame` corre solo si el escenario está en pantalla y `sSuave` todavía se mueve.
- Las posiciones se escriben por `ref` en `transform` y `opacity`, nunca con `setState` por fotograma.

Capas, de atrás hacia adelante: `poster.webp` como `<img>` real, canvas, vidriera, textos y etiquetas, indicador de progreso.

Funciones: `seg(v,a,b) = clamp((v−a)/(b−a), 0, 1)`, `smooth(t) = t²(3−2t)`, `ease(t) = t<.5 ? 4t³ : 1−(−2t+2)³/2`.

## 5. Línea de tiempo

| `s` | Botín | Texto |
|---|---|---|
| 0 → .05 | Clip 1, primer fotograma | Escena 1 visible |
| .05 → .32 | Clip 1 completo, lineal | La escena 1 sale en .05 → .12. La escena 2 entra en .15 → .21 |
| .32 → .37 | Quieto, suela a la vista | La escena 2 sale en .33 → .38 |
| .37 → .52 | Clip 2 completo, `ease` | El título 3 entra en .40 → .46 |
| .52 → .66 | Quieto, capas abiertas | Etiquetas: cada una entra en `.50 + .015·i → .54 + .015·i`. Salen en .65 → .68 |
| .66 → .78 | Clip 2 al revés, `ease` | El título 3 sale en .68 → .74 |
| .78 → .90 | Vuela al centro de la vidriera, `ease` | La vidriera aparece en .82 → .90 |
| .90 → 1 | Quieto en su lugar | Escena 4 completa y clickeable |

- Los textos entran con `opacity` y 24 px hacia arriba, y salen subiendo 40 px.
- Con opacidad 0 llevan `visibility: hidden`, para que no reciban clics ni foco.

**Entrada al cargar (solo si `s` = 0):** una máscara de luz recorre el póster de izquierda a derecha en 1,1 s, y los textos de la escena 1 entran escalonados cada 80 ms. El título tiene que ser visible aunque el JavaScript de la animación falle.

## 6. Textos (español rioplatense, exactos)

**Escena 1**
- Línea superior: `BOTINES ALTA GAMA · CÓRDOBA`
- Título, único `<h1>` de la página: `EL BOTÍN` / `ES EL PROTAGONISTA.`
- Párrafo: `Nike, Adidas y Puma de alta gama. Envíos a todo el país.`
- Botones: `VER BOTINES →` (lleno, a `/marcas`) y `LANZAMIENTOS` (contorno, a `/lanzamientos`)
- Abajo al centro: `DESLIZÁ`, con una línea vertical de 32 px. Desaparece al empezar el scroll.

**Escena 2:** título `MIRALO DE CERCA.` / párrafo `Suela y tapones: lo que define cómo pisás en la cancha.`

**Escena 3:** título `CADA CAPA CUENTA.` / etiquetas `CAPELLADA`, `PLANTILLA`, `PLACA`, `TAPONES`

**Escena 4:** título `ELEGÍ EL TUYO.` / línea `10% OFF pagando por transferencia.` / botón lleno `VER TODA LA TIENDA →`, a `/marcas`

No agregues pesos, materiales, testimonios, cantidad de clientes ni garantías. Son datos que no tenés.

## 7. Composición

### Escritorio (más de 860 px)

| Elemento | Posición |
|---|---|
| Botín, escena 1 | Ocupa el 58 % del ancho del escenario, centrado en x 64 %, y 52 % |
| Texto, escena 1 | Izquierda, margen `clamp(24px, 5vw, 80px)`, centrado en vertical. Título `clamp(64px, 8.4vw, 136px)` |
| Botín, escena 2 | Centrado en x 38 % |
| Texto, escena 2 | Columna derecha desde x 64 %. Título `clamp(48px, 5.6vw, 92px)` |
| Capas, escena 3 | La pila ocupa el 74 % del alto, centrada en x 50 % |
| Título, escena 3 | Izquierda, máximo 28 % del ancho |
| Etiquetas | A la derecha de la pila, alineadas en x 72 %. Línea de 1 px desde cada anclaje del manifest, que crece de 0 a 100 % |
| Vidriera | Cinco lugares sobre una misma línea de base: dos productos, el botín protagonista, dos productos. El central es 1,25 veces más grande |
| Título, escena 4 | Centrado arriba. El botón va centrado debajo de los nombres y precios |

La posición y la escala del botín se interpolan entre escenas usando los rectángulos del manifest. Si el título de la escena 1 llega al botín, queda por encima y legible.

### Celular (hasta 860 px)

- Es el caso principal: la mayoría del tráfico de una tienda que vende por Instagram entra desde el teléfono.
- Escena 1: título arriba (`clamp(50px, 15vw, 84px)`), botín al 92 % del ancho en el centro, párrafo y botones abajo.
- Escenas 2 y 3: título arriba, botín centrado. Las capas ocupan el 58 % del alto, corridas a x 36 %, con las etiquetas (11 px) a la derecha.
- Escena 4: título, botín protagonista al 46 % del ancho, los cuatro productos en una grilla de 2 × 2 y el botón. Todo tiene que entrar en 390 × 664 (iPhone con las barras del navegador visibles). Si falta lugar, achicá el protagonista antes que los textos.
- El botón flotante de Instagram (54 px, abajo a la derecha) no puede tapar botones ni precios.

### Productos de la vidriera

Cada uno es un `<a href="/marcas/…/…/<id>">` real que navega con `navigate()`, con nombre, precio y foco visible. Al pasar el mouse sube 8 px. Debajo de cada botín, protagonista incluido, va una sombra elíptica suave; sin pedestales. El protagonista no lleva nombre ni precio, porque no es un producto a la venta.

## 8. Carga y dibujo

1. El póster es el primer elemento grande que se ve: `<img fetchpriority="high">` con `width`, `height` y `<picture>` para celular. Precargalo desde `index.html` solo si la ruta es `/`.
2. Después del póster, bajá los fotogramas con hasta 6 descargas simultáneas: primero 1 de cada 8 de ambos clips, después 1 de cada 4, después el resto. Así el scroll responde enseguida.
3. Guardá los `Blob` y decodificá con `createImageBitmap` en una caché de hasta 24 imágenes, precargando 3 hacia atrás y 8 hacia adelante según la dirección. Llamá a `close()` en las que salen. Decodificar todo a la vez ocupa cientos de MB y cierra la pestaña en iPhone.
4. Dibujá el fotograma **más cercano**, sin mezclar dos: en un giro, la mezcla deja fantasmas. Si no está listo, usá el disponible más próximo. Nunca un cuadro vacío.
5. Entre el clip 1 y el 2, fundí los primeros 4 fotogramas del clip 2 sobre el último del clip 1.
6. Resolución del canvas: `devicePixelRatio` hasta 2, sin pasar los 1600 px de ancho en escritorio ni los 1080 px en celular.
7. Difuminá a `#0a0a0a` el 6 % exterior de los cuatro bordes del cuadro. En el vuelo a la vidriera, usá además una máscara elíptica alrededor del botín para no tapar a los vecinos.
8. Al desmontar: cancelá descargas, `requestAnimationFrame` y observers, y cerrá los bitmaps.

**Versión estática**, sin escenario fijo ni secuencia, con el póster y los textos de la escena 1 seguidos por la vidriera. Se usa si:
- `prefers-reduced-motion: reduce`;
- `navigator.connection.saveData` está activo;
- falla el manifest, o más del 20 % de los fotogramas.

## 9. Mejoras al resto del sitio

Son problemas que ya existen hoy. Hacé las de prioridad alta junto con el hero, en commits separados.

### Prioridad alta

| Problema actual | Arreglo |
|---|---|
| El inicio baja unos **30 MB en 150 archivos**: ninguna de sus 129 imágenes es diferida | `loading="lazy" decoding="async"` en todas las imágenes de tarjetas. En el carrusel de novedades, montá solo la diapositiva visible y sus vecinas. |
| El popup de suscripción salta a los **400 px de scroll** o a los 8 s: taparía la historia | En `/`, mostralo recién cuando el usuario pasó la historia. En las demás páginas, igual que ahora. |
| El popup **también aparece en el checkout**: compara la ruta con `checkout`, pero la ruta empieza con `/` | Corregí la condición a `/checkout` y sumá las páginas `/pago-…`. |
| Se cargan las versiones **de desarrollo** de React | Cambiá a `react.production.min.js` y `react-dom.production.min.js` 18.3.1 y recalculá los hashes `integrity` desde el archivo real. |
| El `body` conserva el margen de 8 px del navegador, que deja un marco alrededor del sitio | `body { margin: 0 }`, y revisá que no aparezca scroll horizontal. |
| El menú, el logo y el pie usan `href="#"` y las tarjetas son `<article onClick>`: no se abren en otra pestaña ni con teclado, y Google no los sigue | Links `<a href="/ruta">` reales. Interceptá solo el clic simple y dejá pasar Ctrl/Cmd y el botón del medio. |
| Las imágenes tienen `alt=""` | Nombre y color del producto, o título de la nota. |

### Orden del inicio después del hero

1. `BOTINES EN STOCK`: el carrusel actual, que hoy queda debajo de las novedades. Mostrá hasta 12 productos con filtro por marca (Todos, Nike, Adidas, Puma) y `VER TODA LA TIENDA →`. Sacá el avance automático.
2. `ÚLTIMAS NOVEDADES`: el carrusel de notas destacadas, que conserva todas sus opciones del admin. Sus títulos pasan de `<h1>` a `<h2>`.
3. Franja de confianza con lo que el sitio ya informa: envíos a todo el país, 10% OFF por transferencia, cambios (link a `/politica-cambios`) y consultas por Instagram.

### Para consultarme antes de hacerlo

- Compilar los `.jsx` antes del deploy en vez de usar Babel en el navegador.
- Activar la optimización de imágenes de Vercel (puede tener costo).
- Revisar el peso de los productos: 105 de los 120 dicen "186 gr.", lo que parece un valor copiado.
- Revisar la política de cambios: dice "siete (30) días".

## 10. Lo que no se toca

- `api/`, `admin.*`, `data.js`, el checkout, los cupones y los mails.
- Google Tag Manager, Analytics, el pixel de Meta y sus eventos. Solo agregá `hero_cta_click`, con `gtag` y el nombre del botón, en los botones y productos del hero.
- Las reglas de `rewrites` y `ignoreCommand` de `vercel.json`.

## 11. Verificación

Corré los tests de `tests/` antes de empezar y anotá cuáles pasan; al final tienen que pasar por lo menos los mismos. Después probá en un navegador real, con capturas en `s` = 0, .20, .35, .58, .72, .85 y 1, a 1440 × 900, 768 × 1024, 390 × 844 y 390 × 664.

- [ ] El título y el botín se ven antes de que termine de bajar la secuencia.
- [ ] El botín gira, se abre, se cierra y aterriza sin saltos, y se revierte al subir.
- [ ] El borde del video no se distingue del fondo, ni con el brillo de la pantalla al máximo.
- [ ] Las cuatro líneas guía tocan la parte que nombran en todos los tamaños.
- [ ] Ningún texto se corta, se superpone ni queda debajo del nav o del botón de Instagram.
- [ ] Los cuatro productos abren su ficha, con el nombre y el precio del catálogo.
- [ ] El popup no aparece durante la historia ni en el checkout.
- [ ] Ir a un producto y volver con "atrás" no deja la historia trabada ni en blanco.
- [ ] Con movimiento reducido se ve la versión estática completa.
- [ ] La carga inicial de `/`, sin scrollear, incluida la secuencia, baja como máximo 10 MB en escritorio y 5 MB en celular.
- [ ] Agregar al carrito y llegar al checkout funciona igual que antes. No hagas un pago real.
- [ ] No hay errores nuevos en la consola.

Al terminar, mostrame las capturas, el peso de carga antes y después, y lo que haya quedado sin resolver. No publiques en producción sin mi OK.
