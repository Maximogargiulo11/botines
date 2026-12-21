Diseñá una página de inicio interactiva para **Botines Alta Gama**, una tienda online de botines de fútbol de Córdoba, Argentina (botinesaltagamacba.com). Quiero una página HTML real que se pueda scrollear, no una imagen ni pantallas sueltas.

La página abre con una historia a pantalla completa. El protagonista es un botín real que vendemos, el **Nike Mercurial Vapor 17 Elite FG SE Vini Jr.**, y **su movimiento lo controla el scroll**: gira, muestra la suela, se abre en capas, se vuelve a cerrar y queda listo para comprar. Al subir, todo se revierte.

## Archivos adjuntos

| Archivo | Uso |
|---|---|
| `giro.mp4` | El botín gira de perfil a la suela. 16:9, fondo `#0a0a0a` |
| `capas.mp4` | Empieza donde termina `giro.mp4`. El botín se abre en tres partes: capellada, plantilla y suela |
| `k1-perfil` | Imagen inicial, idéntica al comienzo de `giro.mp4` |
| `logo.png` | Logo blanco, fondo transparente |
| `BebasNeue-Regular.ttf` | Tipografía de títulos |
| `producto-1` a `producto-4` | Fotos de catálogo, fondo gris claro |

Usá los archivos tal cual. **No dibujes el botín con SVG, CSS ni formas 3D, y no lo reemplaces por otro.** Si falta un archivo o no podés usar un video, avisame antes de seguir.

La página tiene que ser autónoma: sin librerías, fuentes ni imágenes de otros sitios.

## Identidad visual

- Fondo `#0a0a0a` en toda la página. Texto `#ffffff`, secundario `#b5b5b5`, líneas `#222222`.
- El único color fuerte es el naranja del botín. No lo repitas en botones ni títulos.
- Títulos: Bebas Neue, peso 400, mayúsculas, interlineado .95. Cuerpo y botones: Inter o la sans del sistema.
- Ángulos rectos. Botón lleno: fondo blanco, texto negro. Botón de contorno: borde blanco de 1 px. Alto 48 px, texto de 13 px en mayúsculas con tracking de .1em.
- Estética de revista deportiva: mucho negro, tipografía enorme, pocos elementos. Sin degradados, neón, partículas, pelotas ni estadios.

## Barra superior

Fija, 72 px, fondo `#0a0a0a` y línea inferior. Logo a la izquierda; en el centro INICIO, LANZAMIENTOS y BOTINES; carrito a la derecha. En celular: logo, menú desplegable y carrito.

## Cómo funciona el scroll

- Un contenedor alto, de 6 pantallas en escritorio y 5 en celular, tiene adentro un escenario `position: sticky` que ocupa la pantalla debajo de la barra.
- `s` es el avance dentro del contenedor, de 0 a 1. Todo depende de `s`. Suavizalo para que la rueda del mouse no dé saltos.
- **No uses el video como un video.** Al cargar, recorré cada uno con `currentTime`, esperá el evento `seeked` y guardá los fotogramas como `ImageBitmap`: 48 por video a 960 × 540 en escritorio, 28 a 640 × 360 en celular. Después dibujá en un canvas el fotograma que corresponde a `s`. Así funciona fluido hacia atrás.
- Mostrá `k1-perfil` desde el primer instante. Mientras se preparan los fotogramas, usá el más cercano disponible. Nunca un cuadro vacío ni una pantalla de carga.
- No mezcles dos fotogramas, porque deja fantasmas.
- Difuminá los cuatro bordes del cuadro hacia `#0a0a0a`: no se tiene que notar dónde termina el video.

## Línea de tiempo

| `s` | Botín | Textos |
|---|---|---|
| 0 → .05 | Perfil, quieto | Escena 1 |
| .05 → .32 | `giro` completo | Sale la escena 1 (.05 → .12), entra la 2 (.15 → .21) |
| .32 → .38 | Quieto, suela a la vista | Sale la escena 2 |
| .38 → .53 | `capas` completo | Entra el título de la escena 3 |
| .53 → .66 | Quieto, abierto | Las tres etiquetas se dibujan una por una y salen al final |
| .66 → .78 | `capas` al revés | Sale el título de la escena 3 |
| .78 → .90 | `giro` al revés, mientras se achica y va a su lugar final | Entra la escena 4 |
| .90 → 1 | Quieto, de perfil | Escena 4 completa y clickeable |

Los textos entran con opacidad y 24 px hacia arriba, y salen subiendo. Los que no se ven no reciben clics ni foco.

## Escenas

**1. Apertura.** Texto a la izquierda y botín a la derecha, ocupando el 58 % del ancho.
- Línea superior: BOTINES ALTA GAMA · CÓRDOBA
- Título (`h1`, hasta 136 px): EL BOTÍN / ES EL PROTAGONISTA.
- Párrafo: Nike, Adidas y Puma de alta gama. Envíos a todo el país.
- Botones: VER BOTINES → (lleno) y LANZAMIENTOS (contorno)
- Abajo al centro: DESLIZÁ, con una línea vertical fina.

**2. Suela.** Botín a la izquierda, texto a la derecha.
- Título: MIRALO DE CERCA.
- Párrafo: Suela y tapones: lo que define cómo pisás en la cancha.

**3. Capas.** Botín al centro, título a la izquierda, etiquetas a la derecha.
- Título: CADA CAPA CUENTA.
- Etiquetas: CAPELLADA, PLANTILLA, SUELA Y TAPONES. Cada una con una línea blanca de 1 px que llega hasta su parte. Mirá el último fotograma de `capas.mp4` para ubicar las puntas.
- Abajo, chico: Vista ilustrativa.

**4. Compra.** El botín queda a la izquierda, de perfil, con su información debajo. A la derecha, los otros cuatro productos en una grilla de 2 × 2.
- Título: ELEGÍ EL TUYO.
- Protagonista: Nike Mercurial Vapor 17 Elite FG SE Vini Jr. / Naranja / $ 659.999 / botón lleno VER FICHA →
- Los cuatro productos van en tarjetas cuadradas con su fondo gris claro original, y el nombre y el precio debajo.

| Foto | Producto | Precio |
|---|---|---|
| `producto-1` | Nike Phantom 6 Low Elite FG | $ 649.999 |
| `producto-2` | Adidas F50 Hyperfast Elite FG | $ 509.999 |
| `producto-3` | Adidas Predator Elite FT FG | $ 519.999 |
| `producto-4` | Puma Ultra 6 Ultimate FG | $ 439.999 |

## Después de la historia

1. Botón VER TODA LA TIENDA →, centrado.
2. Franja con cuatro datos: Envíos a todo el país / 10% OFF pagando por transferencia / Cambios y devoluciones / Consultanos por Instagram.
3. Pie con logo, menú, @botinesaltagamacba y © 2026 BOTINES ALTA GAMA CBA · CÓRDOBA · ARGENTINA.

Usá los textos tal como están. No inventes pesos, tecnologías, opiniones de clientes, descuentos ni frases de Vini Jr., y no digas que somos tienda oficial de Nike.

## Links

| Elemento | Destino |
|---|---|
| VER BOTINES, BOTINES, VER TODA LA TIENDA | `https://www.botinesaltagamacba.com/marcas` |
| LANZAMIENTOS | `https://www.botinesaltagamacba.com/lanzamientos` |
| VER FICHA | `https://www.botinesaltagamacba.com/marcas/nike/mercurial/ppr6vg5` |
| `producto-1` | `https://www.botinesaltagamacba.com/marcas/nike/phantom/554a5qr` |
| `producto-2` | `https://www.botinesaltagamacba.com/marcas/adidas/f50/1pfedu7` |
| `producto-3` | `https://www.botinesaltagamacba.com/marcas/adidas/predator/qqknisf` |
| `producto-4` | `https://www.botinesaltagamacba.com/marcas/puma/ultra/phb4i4p` |
| Cambios y devoluciones | `https://www.botinesaltagamacba.com/politica-cambios` |
| Instagram | `https://instagram.com/botinesaltagamacba` |

## Celular

Es la versión más importante: diseñala aparte, no la achiques.
- Escena 1: título arriba (hasta 84 px), botín al 92 % del ancho en el medio, párrafo y botones abajo.
- Escenas 2 y 3: título arriba y botín centrado. En la 3, el botín va corrido a la izquierda para dejar lugar a las etiquetas.
- Escena 4: dentro del escenario van el título, el botín, su precio y VER FICHA. Los otros cuatro productos van debajo de la historia, en grilla de 2 × 2.
- Todo tiene que entrar en 390 × 664 sin cortarse.

## Movimiento reducido

Con `prefers-reduced-motion`, mostrá una página normal sin escenario fijo: la escena 1 con `k1-perfil` y, debajo, la escena 4.

## Antes de entregar

Recorré la página completa hacia abajo y hacia arriba, en 1440 × 900 y 390 × 664, y corregí lo que falle:
- El botín se mueve de forma continua, sin saltos entre los dos videos ni cuadros vacíos.
- No se ve el borde del video contra el fondo.
- Las tres líneas tocan la parte correcta.
- Ningún texto se corta, se superpone con otro ni queda debajo de la barra.
