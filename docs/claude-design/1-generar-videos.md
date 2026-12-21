# Paso 1: generar los videos del botín

Botín protagonista: **Nike Mercurial Vapor 17 Elite FG SE Vini Jr.** (naranja).
Se hace en un generador que acepte imágenes de referencia y fotograma inicial y final (por ejemplo, Higgsfield con Seedance). Las fotos `ref-…` están en el kit, carpeta `referencias`.

## A. Tres imágenes, 16:9, 1920 px de ancho o más

Adjuntá siempre **todas** las fotos `ref-…` y pegá este bloque al principio de los tres prompts:

> The exact football boot shown in the reference photos, single boot. Reproduce it faithfully: same silhouette, same orange-to-pink gradient upper, same black textured swoosh shape and position, same yellow laces, same translucent soleplate and stud layout. Do not redesign, recolour or add any logo, text or detail that is not in the references. The boot floats in an empty studio with a flat uniform #0a0a0a background. No floor, no props, no smoke, no person. White rim light from behind, soft key light from upper left. Photorealistic product photography, 85mm lens, everything sharp. The boot stays inside the central 65% of the frame.

| Archivo | Agregar al bloque |
|---|---|
| `k1-perfil` | `Exact side profile, toe pointing right, boot horizontal, filling 60% of the frame width.` |
| `k2-suela` | Sumá `k1-perfil` como referencia. `Three-quarter view from below, toe pointing right and tilted up 35 degrees, the whole outsole and every stud clearly visible, part of the upper still visible.` |
| `k3-capas` | Sumá `k2-suela` como referencia. `Same camera angle, exploded product view: exactly three parts floating apart in a vertical stack on one axis. Top: the complete upper with laces. Middle: a thin plain insole. Bottom: the complete translucent soleplate with its studs attached. Nothing else in frame.` |

**Compará cada imagen con las fotos reales.** Repetila si el logo está deformado, cambió la cantidad o el lugar de los tapones, o apareció texto inventado. Es un producto que vendés: tiene que ser ese botín.

## B. Dos videos, 16:9, 1080p, 5 segundos, sin audio

| Archivo | Inicio → fin | Prompt |
|---|---|---|
| `giro.mp4` | `k1-perfil` → `k2-suela` | `The boot rotates slowly and smoothly in place, from side profile to a three-quarter view of the outsole. Constant speed, locked camera. The boot is rigid: shape, colours and logo never change. Plain #0a0a0a background, no cuts.` |
| `capas.mp4` | último fotograma de `giro.mp4` → `k3-capas` | `The boot separates cleanly into three floating parts along one axis: upper, insole, soleplate. Each part moves in a straight line and stops. Rigid parts, no morphing, locked camera, plain #0a0a0a background, no cuts.` |

No hace falta un tercer video: la página cierra las capas pasando `capas.mp4` al revés.
