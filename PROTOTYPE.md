# Prototipo de la carta de iteración (#563)

**Esta rama no se fusiona.** Es un prototipo desechable de la petición del 31 de diciembre de 2026, hecho de una vez por una sesión autónoma, para que David reaccione sobre algo que se puede recorrer. Lo que llegue al producto saldrá de tickets de decisión, de diseño y de construcción aparte.

Todo lo que es del prototipo lleva `PROTOTYPE (#563)` en un comentario, y en pantalla una etiqueta: «Prototipo. Nada de esta pantalla está decidido todavía».

## Cómo arrancarlo

Con Docker en marcha. La base de datos `backline_563` ya existe en esta máquina, con las cuentas de ejemplo cargadas: quien la arranque aquí puede saltarse las líneas marcadas con «una vez».

```sh
nvm use && pnpm install

# Terminal 1: la API, en el puerto 8563
cd apps/api
docker compose up -d --wait
docker compose exec postgres createdb -U postgres backline_563    # una vez
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/backline_563
export MAIL_TO_LOG=true
export WEB_URL=http://localhost:3563
uv run alembic upgrade head                                       # una vez
uv run python -m tools.prototype_accounts load                    # una vez, o para volver al punto de partida
uv run uvicorn app.main:app --port 8563

# Terminal 2: la web, en el puerto 3563
cd apps/web
NEXT_PUBLIC_PROTOTYPE=1 API_URL=http://localhost:8563 pnpm next dev -p 3563
```

- **Se abre en <http://localhost:3563/prototipo>,** que es el índice de lo que hay que recorrer.
- **`NEXT_PUBLIC_PROTOTYPE=1` es la marca del prototipo.** Con ella, abrir `/` sin sesión lleva a la portada. Sin ella, la web se comporta como dicen sus pruebas.
- **Las cuentas de ejemplo** terminan en `@ejemplo.test` y tienen todas la contraseña `prototipo-563`:

| Cuenta | Papel | Reputación | Zona |
|---|---|---|---|
| `organiza-bien` | Organiza | De fiar | |
| `organiza-nueva` | Organiza | Por conocer | |
| `organiza-mal` | Organiza | En entredicho | |
| `alquila-bien` | Alquila | De fiar | Valencia |
| `alquila-nuevo` | Alquila | Por conocer | Murcia |
| `alquila-mal` | Alquila | En entredicho | Alicante |

- **Para borrarlas:** `uv run python -m tools.prototype_accounts remove`. Para borrar todo lo que el prototipo dejó en la base de datos, además: `drop schema prototype cascade`.

## Qué recorrer, punto por punto de la petición

| # | La petición | Dónde se ve | Qué hacer |
|---|---|---|---|
| 1 | El isotipo es el indicador de carga y rota entre el 1 y el 10 de un potenciómetro real | `/prototipo`, en grande y en línea, sin esperar a nada. Y en cada espera de página del producto: la lista de conciertos, la hoja, el día, la lista de carga, el «se busca», la respuesta y el trato | Mirarlo. Con «reducir movimiento» activado en el sistema, se queda quieto en el 10, con su texto |
| 2 | En la portada, sin sesión, una página que explica el producto y lleva a entrar o registrarse y a la lista de «se busca», con su buscador por ciudad y por pieza | `/` sin sesión lleva a `/portada`. La lista está en `/tablon` | Abrir `/` en una ventana privada. Buscar «valencia» desde la portada. En `/tablon`, buscar por pieza, «cabezal», o por las dos cosas. Cada fila lleva a la página pública del «se busca» que ya existía |
| 3 | Quien organiza y quien alquila se registran o entran. Quien alquila lo hace para pasar de responder a proveer; mientras tanto sigue como invitado con código. Las bandas siguen con el código | `/registro` pregunta para qué es la cuenta. `/sign-in`, el código de siempre, sigue igual, y la portada y `/entrar` llevan a él | Registrarse como «Alquilo mi equipo»: pide la zona y explica qué cambia al tener cuenta. Responder a un «se busca» sin cuenta sigue funcionando como antes |
| 4 | Cada uno tiene su panel de administración, al que llega tras entrar o registrarse | `/panel` | Entrar con `organiza-bien` y con `alquila-bien`. Quien organiza ve sus conciertos por venir y añade uno. Quien alquila ve lo que se busca en su zona y sus respuestas, con el trato de cada una |
| 5 | Un sistema de reputación para los dos, con tres estados | En el panel de cada cuenta, y explicado en la portada | Entrar con las seis cuentas de ejemplo: hay una por papel y por estado |
| 6 | Se entra o se registra con correo y contraseña, o con la cuenta de Google | `/entrar`, `/registro` y `/entrar/google` | Entrar con una contraseña equivocada y con la buena. Entrar «con Google» con cualquier correo: la pantalla avisa de que es una simulación |

Lo he recorrido entero con un navegador sin cabeza, en 390, 820 y 1440 px de ancho: los seis puntos funcionan en los tres.

## Lo que decidió el prototipo, y por qué

### La reputación

- **Los tres estados se llaman «De fiar», «Por conocer» y «En entredicho».** Hablan de confianza, que es para lo que sirve, y no de nota. El neutro no suena a suspenso: quien empieza está «por conocer», no «regular».
- **Sale de lo que ya se guarda:** el resultado que cada parte marca de la otra al terminar un trato, cumplió o falló. No hay estrellas, ni puntos, ni texto público, que el glosario ya descarta («valoración, puntuación, reseña»).
- **La de quien organiza la dicen quienes le alquilaron; la de quien alquila, quienes organizaron.** Van en los dos sentidos, como pide el ADR 0001.
- **Qué sube y qué baja:** cuentan los cinco últimos resultados. Un trato cumplido suma 1 y un fallo resta 2. Con 2 o más, «De fiar»; por debajo de 0, «En entredicho»; lo demás, «Por conocer».

| Últimos resultados | Estado |
|---|---|
| Ninguno, o uno cumplido | Por conocer |
| Dos cumplidos | De fiar |
| Un fallo | En entredicho |
| Un fallo y dos cumplidos | Por conocer |
| Un fallo y cuatro cumplidos | De fiar |

- **Por qué el fallo pesa el doble:** quien falla la noche del concierto deja a un cartel sin tocar. Por qué solo cinco: para que un fallo antiguo deje de pesar y haya forma de salir de «En entredicho».
- **El mando de la marca la dibuja:** aguja en el 10, a medias o en el 1. Va siempre con su palabra y su etiqueta, nunca solo.
- **Se calcula al leer,** como todo lo que depende de otros datos (`docs/agents/server.md`). No se guarda en ningún sitio.

### Las cuentas

- **Una cuenta abre la misma sesión que el código.** La identidad sigue siendo el correo, así que con cuenta funcionan todas las pantallas que ya había: los conciertos de quien organiza y los tratos de quien alquila salen solos, por su correo.
- **Una cuenta tiene un solo papel:** organiza o alquila. Era lo más corto de construir.
- **Quien alquila dice su zona al registrarse,** en texto libre. Es lo que le hace pasar de responder a proveer: su panel le enseña lo que se busca allí.
- **La contraseña pide 8 caracteres o más** y se guarda con scrypt, con una sal por contraseña. Nunca se guarda la contraseña.
- **Un correo sin cuenta y una contraseña equivocada reciben la misma respuesta,** para no decir qué correos tienen cuenta.

### Las pantallas y las direcciones

| Dirección | Qué es |
|---|---|
| `/portada` | La portada sin sesión |
| `/tablon`, con `?ciudad=` y `?pieza=` | La lista pública de «se busca». Lo buscado vive en la dirección |
| `/entrar`, `/entrar/google`, `/registro` | Entrar y registrarse |
| `/panel` | El panel |
| `/prototipo` | El índice del prototipo |

- **El buscador no distingue mayúsculas ni acentos** y encuentra por un trozo: «cadiz» encuentra «Cádiz».
- **La lista solo enseña lo que ya enseña la página pública de cada «se busca»:** la pieza, el día, la sala, la ciudad y hasta cuándo se responde.
- **El panel y la portada son anchos:** una columna en el móvil, dos en la tablet y en el escritorio. Las demás pantallas siguen la columna de siempre.
- **Entrar con un código sin tener cuenta y abrir `/panel`** enseña una pantalla que lo explica y lleva a registrarse o a los conciertos.

### El indicador de carga

- **La aguja va del 1 al 10 y vuelve, 270° en total,** sin pasar por abajo, como un mando de ampli. El isotipo ya la dibuja en el 10.
- **Va siempre junto al texto de espera que ya había,** que no ha cambiado.
- **Solo en las esperas de página.** Los botones que esperan, «Enviando…», siguen como estaban.

## Qué es de mentira

- **La entrada con Google.** No hay conexión con Google: la pantalla pide un correo y un nombre y los da por buenos. Lo dice en un aviso arriba.
- **El registro no comprueba que el correo sea tuyo.** Cualquiera puede registrar el correo de otra persona y entrar en sus conciertos. Por eso **las tres rutas que abren sesión solo responden en local:** desplegadas, contestan 403.
- **Las cuentas de ejemplo, sus tratos pasados y los «se busca» abiertos** son inventados. Los carga `tools/prototype_accounts.py`.
- **«Tienen que registrarse» no se obliga.** Quien organiza puede seguir creando un concierto con solo un código, como hoy. Obligarlo es cambiar la matriz de permisos, que es una especificación.
- **La reputación solo la ve su dueño,** en su panel. La otra parte de un trato no la ve en ningún sitio.
- **No hay recuperar la contraseña, ni cambiarla, ni borrar la cuenta.**

## Con qué choca

### Con el ADR 0001, a propósito

- **El ADR dice que solo se identifica quien se compromete,** y que cada paso previo baja la probabilidad de que alguien de fuera responda. El prototipo enseña una cuenta previa para quien organiza y para quien alquila.
- **Lo que el prototipo conserva del ADR:** responder a un «se busca» sigue sin pedir nada, y el cartel sigue entrando con el enlace de la hoja.
- **Lo que no decide:** si la cuenta es obligatoria. Ver «Decisiones que quedan para David».

### Con las especificaciones: las he esquivado, no cumplido

- **Las cuentas viven en un esquema aparte de PostgreSQL, `prototype`,** que crea su repositorio la primera vez que se usa. No hay migración.
- **Por qué:** una tabla con texto en el esquema de siempre pide una fila por columna en `specs/public_page_decoys.csv`, y una migración que crea un esquema pide su fila en la de migraciones. Un agente de fondo no escribe en `specs/`.
- **Qué significa:** ninguna especificación vigila el correo, el nombre ni la zona de una cuenta. Si esto llega al producto, necesita su migración con vuelta atrás y sus filas.
- **Las pruebas no vacían las cuentas entre una y otra,** porque el `conftest.py` solo vacía el esquema de siempre. Cada prueba del prototipo registra un correo distinto.

### Con las pruebas que ya había

- **`app/(session)/__tests__/Gigs.test.tsx` y `Gigs.Session.test.tsx` fijan que `/` sin sesión manda a identificarse.** La petición quiere ahí la portada. No las he tocado: la portada vive en `/portada`, y solo con `NEXT_PUBLIC_PROTOTYPE=1` se llega a ella desde `/`.

### Con las guías

| Guía | Qué dice | Qué hace el prototipo |
|---|---|---|
| `contract-photo/brand/brand.md` | El dibujo de la marca no se gira | La aguja gira en la espera, y se para en el 1, a medias o en el 10 para la reputación |
| `docs/agents/contract-photo.md` | Una pantalla sigue su foto | Ninguna pantalla nueva tiene foto ni historia. Están dibujadas con los componentes y los tokens que hay |
| `docs/agents/web.md`, «Dos formas de pedir datos» | Una página pública se pinta en el servidor, con caché, y entra en la comprobación de peso | `/tablon` lee desde el navegador, y ninguna página nueva está en `PUBLIC_ROUTES` |
| `docs/agents/web.md`, «Los cuatro papeles» | Un recorrido por funcionalidad, y un componente no llega a `ui/` sin su ciclo | Todo está en un solo recorrido, `features/prototype/`, para borrarlo de una vez. `PasswordField` nace en su `ui/` porque el campo de texto del paquete no oculta lo escrito |
| `docs/agents/testing.md` | Cada página tiene sus pruebas | Las pantallas nuevas de la web no tienen ninguna. La API sí: cada ruta nueva y la regla de la reputación |
| `docs/agents/server.md` | Cada migración se escribe a mano y tiene su vuelta atrás | No hay migración: ver arriba |
| `GLOSSARY.md` | Evitar «proveedor» y «administrador» | La petición dice «proveer» y «panel de administración». En pantalla pone «Alquilo mi equipo» y «Tu panel» |
| Los textos | Se deciden en una sesión de diseño | Todos los textos nuevos los ha escrito el prototipo. Están juntos en `texts.prototype`, en `apps/web/src/shared/texts/es.ts` |

### Con la petición

- **«No la furgoneta cargando»:** en el producto no había ninguna furgoneta de indicador de carga. Las esperas eran solo texto, y la furgoneta es el pictograma de «viaja». El prototipo pone el isotipo donde solo había texto y no toca el pictograma.
- **«Los miembros de las bandas siguen con el código»:** hoy entran con el enlace de la hoja y dicen quiénes son, sin código. He entendido que siguen como están.

## Decisiones que quedan para David

Cada una con lo que cambia para quien usa el producto.

1. **¿La cuenta es obligatoria para organizar?** Hoy alguien crea la hoja de un concierto con su correo y un código, en un minuto. Con cuenta obligatoria, antes elige una contraseña o pasa por Google. Es la pregunta que reabre el ADR 0001.
2. **¿Y para alquilar?** El prototipo la deja voluntaria: quien ve un «se busca» de pasada responde como hoy, y la cuenta es para quien quiere repetir. Si fuera obligatoria al cerrar un trato, sustituiría al enlace del correo «te han elegido».
3. **¿Cómo se comprueba el correo al registrarse?** Sin comprobarlo, alguien registra el correo de otra persona y ve sus conciertos. Lo más corto: el mismo código de seis cifras que ya se envía, una sola vez, al crear la cuenta.
4. **¿Google de verdad?** Pide dar de alta la aplicación en Google y guardar sus credenciales como secreto. A cambio, quien entra así no tiene contraseña que olvidar ni correo que comprobar.
5. **¿Los nombres de los tres estados?** «De fiar», «Por conocer» y «En entredicho». A quien le falló un trato le sale «En entredicho» en su panel: hay que decidir si esa palabra es la que se le quiere decir.
6. **¿La regla de la reputación?** Hoy un solo fallo deja «En entredicho» a quien no tiene más tratos, y hacen falta dos cumplidos para volver a «Por conocer». ¿Es demasiado duro con quien empieza?
7. **¿Quién ve la reputación de quién, y cuándo?** Lo que más cambia el producto: quien organiza podría verla en cada respuesta, antes de elegir; quien alquila, en el «se busca», antes de responder. Hoy solo la ve uno mismo. La página pública tiene una especificación que dice qué puede salir en ella.
8. **¿Un trato cancelado por no reconfirmar cuenta como fallo?** Hoy no cuenta: solo cuenta lo que marca la otra parte. Quien deja tirado a un cartel sin reconfirmar se queda «Por conocer».
9. **¿Una persona puede organizar y alquilar con la misma cuenta?** Una banda que gira organiza fuera y alquila en casa. Hoy necesitaría dos correos.
10. **¿Qué es la zona?** Hoy es un texto libre que se busca dentro de la ciudad del concierto: quien escribe «L'Horta» no encuentra nada de «Valencia».
11. **¿Qué más administra el panel de quien alquila?** «Proveer» puede querer decir tener apuntadas sus piezas, con sus especificaciones, para no escribirlas en cada respuesta. El prototipo no lo hace: solo enseña su zona y sus respuestas.
12. **¿La portada va en `/`?** Hoy `/` sin sesión manda a identificarse. Con la portada ahí, quien llega por primera vez entiende qué es esto antes de que le pidan el correo, y quien ya tiene sesión no nota nada.
13. **¿La lista de «se busca» es el tablón del glosario?** El glosario lo define por ciudad. El prototipo lo enseña entero, con buscador.
14. **¿El isotipo puede girar?** La ficha de la marca dice que no. Si gira, hay que decir dónde: solo en la espera, o también como medidor de la reputación.
15. **¿Los botones que esperan llevan también el isotipo?** Hoy cambian su texto a «Enviando…». El prototipo no los toca.

## Qué he comprobado

- **`pnpm check:api` y `pnpm check:web`, en verde.**
- **El recorrido de arriba, entero,** en móvil, tablet y escritorio, con un navegador sin cabeza contra la API y la web en local.
- **No he pasado `pnpm check:e2e` ni el guion de la demo,** que no tocan nada de esto.

## Cómo se borra

La rama no se fusiona, así que basta con borrarla. En la base de datos local quedan el esquema `prototype` y los conciertos de ejemplo cuyo enlace empieza por `prototipo-`: se van con `tools.prototype_accounts remove` y `drop schema prototype cascade`, o borrando la base de datos `backline_563`.
