# backline

El vocabulario del producto (nombre provisional): cómo se reparte y se concreta el equipo compartido de un concierto entre las bandas que tocan esa noche. Las definiciones vienen de `docs/discovery/`.

## Lenguaje

### El equipo

**Backline**:
El equipo grande que se comparte en el escenario: la **base de batería** y los amplificadores con sus **pantallas**.
_Evitar_: equipo (a secas), material

**Base de batería**:
El bombo, los timbales y los herrajes. La caja, los platos y el pedal no forman parte de ella: son de cada batería.
_Evitar_: batería (cuando se habla solo de lo que se comparte)

**Pantalla**:
El mueble de altavoces de un amplificador. Encima va el **cabezal**.
_Evitar_: bafle, caja (se confunde con la caja de la batería)

**Cabezal**:
El amplificador sin altavoces, que se conecta a una **pantalla**.
_Evitar_: cabeza, ampli (a secas)

**Combo**:
El amplificador que lleva el **cabezal** y la **pantalla** en un solo mueble.

**Pieza**:
Cada elemento del **backline** que se pone, se alquila o se carga por separado.
_Evitar_: ítem, artículo, producto

**Especificaciones**:
Lo que hay que saber de una **pieza** para decidir si vale: modelo, medidas, modificaciones y estado.
_Evitar_: características, ficha técnica

### El concierto

**Concierto**:
La noche en que toca un **cartel**: el día, la ciudad, la sala, los horarios y las bandas. Lo que se apunta de su equipo es la **hoja del concierto**: se añade un concierto, y dentro está su hoja.
_Evitar_: bolo, evento, «hoja» cuando se habla de la noche

**Cartel**:
Las bandas que tocan una misma noche.
_Evitar_: lineup, programa

**Gira**:
Dos o más conciertos seguidos que una banda hace fuera de su ciudad. Es el caso general del producto: agrupa las **hojas del concierto** de cada fecha.
_Evitar_: tour, ruta

**Fecha suelta**:
Un concierto fuera que no forma parte de una serie. Se trata como la **gira** más sencilla, de una sola fecha.
_Evitar_: bolo

**Hoja del concierto**:
La relación, pieza a pieza, del **backline** que un concierto necesita y de quién pone cada cosa. Es el medio para conseguir lo que falta, no el fin.
_Evitar_: rider, ficha, evento

**Poner**:
Aportar una pieza a un concierto sin cobrar por ello. Dentro del **cartel** se cambian «unos bultos por otros»; la sala también puede poner algo suyo.
_Evitar_: prestar, ceder, aportar

**Alquilar**:
Llevar a la sala una pieza propia a cambio de lo pactado en un **trato**. Quien alquila es quien lleva la pieza y cobra: alguien de fuera del **cartel** o la propia sala. El cartel no alquila: busca y cierra el trato.
_Evitar_: proveedor, arrendador; «poner» cuando hay dinero de por medio

**Trato**:
Lo que acuerdan **quien organiza**, que responde por el **cartel**, y quien **alquila** una pieza: qué pieza, cuándo se entrega y se recoge, a cambio de qué y qué pasa si se rompe o si falla. Dentro del cartel no hay trato.
_Evitar_: contrato, reserva, pedido

**Se busca**:
La petición de una pieza que la **hoja del concierto** no tiene cubierta, dirigida a quien pueda **alquilarla**. Dice qué pieza es, con sus especificaciones, el día y la sala. No lleva precio: lo pone quien alquila al responder.
_Evitar_: anuncio, oferta, demanda

**Respuesta**:
Lo que contesta a un **se busca** quien puede **alquilar** la pieza: cuál es la suya, con sus **especificaciones**, y su precio. No exige identificarse.
_Evitar_: oferta, propuesta, candidatura

**Zona**:
El área que quien **alquila** está dispuesto a cubrir para llevar sus piezas a una sala. La decide él, no quien busca.
_Evitar_: radio de búsqueda, cercanía

**Tablón**:
La lista pública de los **se busca** abiertos en una ciudad.
_Evitar_: mercado, anuncios, catálogo

**Fecha límite**:
El día en que, si un **se busca** sigue sin **trato**, entra el **plan B**.

**Plan B**:
Lo que pasa con una **pieza** si el **trato** falla o no llega a cerrarse: qué banda la pone o con qué se toca. Se decide antes de publicar el **se busca**.
_Evitar_: alternativa, respaldo

**Reconfirmación**:
La confirmación que quien **alquila** repite unos días antes del concierto, con los horarios definitivos delante.
_Evitar_: recordatorio, check-in

**Trato cancelado**:
Un **trato** cerrado que ya no se va a cumplir, porque lo dice una de las dos partes o porque quien **alquila** no hizo la **reconfirmación**. En ese momento entra el **plan B**.
_Evitar_: roto (romper es dañar una **pieza**), caído (se dice de una banda que se cae del **cartel**), suspendido, abortado

**Aval**:
La constancia de que alguien del **cartel** conoce a quien **alquila**. Es un dato del **trato**, no un requisito.
_Evitar_: verificación, garantía

**Resultado**:
Lo que cada parte de un **trato** dice de la otra después del concierto: cumplió o falló.
_Evitar_: valoración, puntuación, reseña

**Nos vale**:
Lo que dice una banda cuando acepta tocar con una **pieza** que no es suya.

**Traemos lo nuestro**:
Lo que dice una banda cuando decide cargar con su propia **pieza** aunque haya otra en la sala.

**Lista de carga**:
Las **piezas** que una banda mete en su vehículo para un concierto.
_Evitar_: inventario, checklist

**Quien organiza**:
La persona del **cartel** que crea la **hoja del concierto**, publica los **se busca** y cierra los **tratos**. Puede ser de cualquier banda del cartel, aunque no sea quien montó el concierto.
_Evitar_: administrador, promotor, propietario

**Local**:
El local de ensayo de una banda, donde vive su equipo. No es el sitio donde se toca.
_Evitar_: sala (cuando se habla del local de ensayo)

**Recaudación**:
Lo que una banda cobra por un concierto.
_Evitar_: caja (se confunde con la caja de la batería)

## En el código

El código se escribe en inglés (`docs/adr/0008-codigo-en-ingles-glosario-en-espanol.md`). Cada término tiene un solo nombre en el código, y es este.

Revisada por David el 11 de diciembre de 2026. Los nombres de las piezas concretas solo hacen falta si acaban siendo categorías en el código.

| Término | En el código | Nota |
|---|---|---|
| Backline | `backline` | |
| Base de batería | `drum_kit` | |
| Pantalla | `cabinet` | |
| Cabezal | `amp_head` | |
| Combo | `combo` | |
| Pieza | `piece` | No `item` |
| Especificaciones | `specs` | |
| Concierto | `gig` | No `show`, `concert` ni `event` |
| Sala | `venue` | |
| Banda | `band` | |
| Cartel | `lineup` | No `bill`, que se confunde con una factura |
| Gira | `tour` | |
| Fecha suelta | Sin nombre propio | Es una `tour` de una sola fecha |
| Hoja del concierto | `gig_sheet` | No `rider` |
| Poner | `provide` | No `lend` |
| Alquilar | `rent` | |
| Quien alquila | `supplier` | No `renter`, que en inglés puede ser cualquiera de las dos partes |
| Trato | `deal` | No `agreement`, `contract` ni `booking` |
| Se busca | `wanted` | No `request`, que se confunde con una petición HTTP. Tampoco `ad` ni `offer` |
| Respuesta | `reply` | No `response`, que se confunde con la respuesta HTTP. Tampoco `offer` ni `bid` |
| Zona | `zone` | |
| Tablón | `board` | |
| Fecha límite | `deadline` | |
| Plan B | `plan_b` | No `fallback`, que es una palabra técnica |
| Reconfirmación | `reconfirmation` | No `reminder` |
| Trato cancelado | `cancelled` | Es un estado del `deal` |
| Aval | `vouch` | No `endorsement`, `verification` ni `guarantee` |
| Resultado | `outcome` | No `result`, `rating` ni `review` |
| Nos vale | `accepts_shared` | |
| Traemos lo nuestro | `brings_own` | |
| Lista de carga | `load_list` | No `inventory` ni `checklist` |
| Quien organiza | `organizer` | No `admin` ni `owner` |
| Local | `rehearsal_space` | |
| Recaudación | Sin nombre | No aparece en el código: el producto no mueve dinero |

