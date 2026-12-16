# Respuesta enviada

Identificador: `reply-sent`. Es una pantalla, no un componente UI.

## Para qué sirve

Confirma que la respuesta ha llegado y dice qué pasa ahora.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `no-back` |
| El texto | Una línea en `strong` y dos párrafos `body` |
| Volver | `Link`, «Volver al «se busca»» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `default` | Enviada | La respuesta ha llegado | No hay acción principal |

- **Dice el correo que se escribió,** para que quien lo haya escrito mal se dé cuenta.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. No hay barra de abajo: solo se lee |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. No hay barra de abajo: solo se lee |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. Tampoco hay barra |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Lleva la cabecera con la marca en los tres anchos:** es una pantalla sin tarea en curso. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El correo se lee entero,** aunque parta en dos líneas.

## Textos

| Qué | Texto |
|---|---|
| Título | «Respuesta enviada» |
| Gracias | «Gracias por echar un cable.» |
| Qué pasa ahora | «Quien organiza el concierto la verá junto a las demás. Si te eligen, te avisamos en» y el correo |
| Mientras | «Hasta entonces no tienes que hacer nada.» |
| Enlace | «Volver al «se busca»» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- No dice «ya la tienen»: se entendería que ya tienen la pieza.

## Lo que no hace

- No deja corregir el correo ni la respuesta.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `reply-sent / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `default` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19d103b754a7` | ![](captures/default.light.png) | ![](captures/default.dark.png) |
| `default` | Tablet, 768 px | `03a46d67-49b0-8045-8009-19f9e06247a2` | ![](captures/default-tablet.light.png) | ![](captures/default-tablet.dark.png) |
| `default` | Escritorio, 1280 px | `03a46d67-49b0-8045-8009-19f9e2290cfa` | ![](captures/default-desktop.light.png) | ![](captures/default-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
