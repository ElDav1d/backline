# El plan

Cómo se construye backline (nombre provisional) antes del 31 de diciembre de 2026: calendario, alcance medido y recortado, stack, identidad y avisos, regla de aprendizaje, sistema de diseño, entorno de agentes y tickets. Parte de `03-solucion.md` y de `04-direccion-visual.md`, que no se reabren salvo que una decisión técnica lo obligue. Cuando ocurre, se dice aquí y lo decide David.

- **Fecha:** sesión 2b, del 7 al 8 de diciembre de 2026.
- **Método:** preguntas a David, de una en una, con Fable (un agente de IA, Claude Fable 5.2) como entrevistador. En cada pregunta Fable hace una apuesta para que David la acepte o la corrija. Antes de preguntar, Fable comprobó en fuentes primarias lo que el plan no puede dar por sabido.
- **Fuente:** una sola persona, David.
- **Estado:** cerrado. La especificación y los tickets están publicados en GitHub Issues. Todo está aceptado «de momento»: cada decisión abierta tiene su fecha tope y su ticket.

## Hasta dónde ha llegado la sesión

| Bloque | Estado |
|---|---|
| Lectura de la discovery, del glosario y de los ADR | Hecho |
| Comprobación de versiones, planes gratuitos, Figma y Claude Code | Hecho. Está en «Hechos comprobados» |
| 1. Calendario, capacidad y doble vía | Hecho, como punto de partida |
| 2. Medir y recortar | Hecho. La lista cerrada está aceptada «de momento» |
| 3. Stack y arquitectura | Hecho. Decididos la web, el acceso a datos, el alojamiento, la arquitectura por dentro, FastAPI, la estrategia de pruebas, el monorepo, los datos en el navegador, el idioma del código y que el inglés no entra. Quedan como provisionales Pydantic, los tipos generados del contrato y PostgreSQL 18. Node 24, pnpm 11, Python 3.14, `uv` 0.13 y mypy, decididos en el #6 |
| 4. Identidad y avisos | Hecho. El canal es el correo, se envía desde una cuenta nueva, entran los avisos que salen de un hecho y un trato se puede cancelar |
| 5. Regla de aprendizaje | Hecho. En el front David dirige y revisa. En el servidor Fable escribe las especificaciones, que son tablas, y David las revisa y hace un cambio a mano antes de aprobarlas. Las fechas de las cuatro defensas sin agente se ponen en el bloque 8 |
| 6. Sistema de diseño y Figma | Hecho. No se paga por diseñar: Figma gratuito no da de sí. Penpot pasó la evaluación el martes 8 y es la herramienta de diseño. Decididos los doce componentes UI, el orden de diseño y la dirección de los tokens. El formato de la foto del contrato, fijado como provisional |
| 7. Entorno de agentes | Hecho. El repositorio pasa a público como está. El entorno está escrito como provisional, con su deuda. Los tres primeros tickets del entorno se hacen en primer plano |
| 8. Configuración, especificación y tickets | Hecho. La especificación es el issue 5, y los 82 tickets van del 6 al 87, con sus bloqueos y sus hitos |

## Cómo leer este documento

Las etiquetas de origen de `01-problema.md` y `03-solucion.md` siguen valiendo para lo que dice David. Para los hechos técnicos esta sesión usa tres:

| Etiqueta | Qué significa |
|---|---|
| Comprobado | Leído el 7 de diciembre de 2026 en la fuente primaria: el registro de paquetes, la documentación oficial o la página de precios del proveedor |
| Secundario | Leído ese día en una fuente que no es la del proveedor. Orienta, no decide |
| Sin comprobar | No se pudo leer o la fuente no lo dice. Se comprueba al llegar al ticket que depende de ello |

Los precios están en dólares cuando la fuente los da en dólares. Ninguno se ha convertido.

Las preguntas a David, con su número, están en `05-plan-rastro.md`. Las reglas que un agente necesita al construir están en las guías de `docs/agents/`; aquí queda el porqué, con un enlace.

## Hechos comprobados antes de preguntar

Nada de esta sección es una decisión. Es lo que había el 7 de diciembre de 2026.

### El calendario

- **Hoy es lunes 7 de diciembre.** El 31 cae en jueves. Quedan 25 días contando hoy.
- **El martes 8 y el viernes 25 son festivos nacionales.** Comprobado en el calendario del sistema; los festivos, conocimiento general.

### El punto de partida técnico

Comprobado en la máquina de David y en GitHub.

| Qué | Lo que hay | Qué implica |
|---|---|---|
| Repositorio | Privado, en un plan personal gratuito | La API responde que la protección de ramas exige GitHub Pro o un repositorio público. Hoy nada impide por norma un push a `main` |
| Issues | Activados, sin ninguno. No existen las etiquetas `ready-for-agent` ni `ready-for-human` | Se crean en el bloque 8 |
| `gh` | 2.97.0 | Admite dependencias nativas entre issues y subissues |
| Claude Code | 2.1.337 | |
| Node | 23.11.0, una versión que ya no recibe soporte | Las versiones con soporte largo son la 24 y la 26 |
| pnpm | 11.21.0. La última es la 12.26.0 | |
| Python | 3.9.6, el del sistema | Las versiones actuales las instala `uv` |
| `uv` | 0.12.3. La última es la 0.13.13 | |
| Docker | 29.7.2 | Sirve para PostgreSQL en local |
| PostgreSQL | No está instalado | |
| Máquina | Apple M1, 8 núcleos, 8 GB de memoria y 13 GB de disco libres | La memoria y el disco limitan cuántas sesiones corren a la vez en local |

### Versiones actuales

Comprobado en el registro de npm, en PyPI y en endoflife.date. Es la última versión estable publicada, no la elegida.

| Lado | Paquete | Última estable | Aviso |
|---|---|---|---|
| Web | React | 19.3.1 | |
| Web | TypeScript | 7.0.2 | typescript-eslint 8.74.0 y `eslint-config-next` 16.5.1 declaran que admiten TypeScript por debajo de la 6.1. Con ellos, el lint exige TypeScript 6 |
| Web | Vite | 8.4.1 | |
| Web | Vitest | 5.1.2 | El complemento de Storybook 11 declara que admite la 4 y la 5 |
| Web | Storybook | 11.0.3 | La 11 es reciente: en octubre aún era alfa. La línea anterior es la 10.6. Su integración con Next.js admite la 15 y la 16 |
| Web | Next.js | 16.5.1 | Su guía oficial remite a Serwist para leer sin conexión con un service worker |
| Web | Serwist | 9.6.0 | Admite Next.js desde la 14, también con Turbopack |
| Web | Playwright | 1.65.2 | |
| Web | ESLint | 10.16.0 | |
| Web | typescript-eslint | 8.74.0 | |
| Web | Prettier | 3.10.2 | |
| Web | React Router | 8.5.3 | |
| Web | vite-plugin-pwa | 2.0.0 | |
| Web | axe-core | 4.14.1 | |
| Web | Style Dictionary | 5.8.0 | |
| Web | TanStack Query | 5.108.6 | Pesa 13,5 kB comprimido, según Bundlephobia. Su complemento para guardar la caché en el dispositivo va en la misma versión |
| Web | SWR | 2.5.1 | Pesa 5,7 kB comprimido, según Bundlephobia |
| Web | next-intl | 4.16.4 | Declara que admite Next.js 16. Pesa 13,2 kB comprimido, según Bundlephobia |
| Web | Turborepo | 2.11.14 | No se usa |
| Web | Nx | 24.1.1 | No se usa |
| API | Python | 3.15.2. La 3.14 va por la 3.14.10 | La 3.15 salió en octubre de 2026 |
| API | FastAPI | 0.165.2 | Pide Python 3.11 o superior |
| API | Uvicorn | 0.55.0 | |
| API | psycopg | 3.3.9 | |
| API | Alembic | 1.20.1 | |
| API | SQLAlchemy | 2.1.10 | |
| API | Pydantic | 2.14.4 | |
| API | Jinja2 | 3.1.6 | |
| API | Ruff | 0.17.6 | |
| API | mypy | 2.4.1 | |
| API | ty | 1.2.0 | |
| API | pytest | 9.2.0 | |
| API | mutmut | 3.10.0 | |
| API | import-linter | 2.17 | Pide Python 3.11 o superior. Comprueba en la CI qué módulo puede importar a cuál |
| API | Django | 6.1.4 | No se usa. Comprobado para la pregunta 31 |
| API | Django Ninja | 1.8.0 | No se usa. Es lo que le daría a Django una API con esquema OpenAPI |
| API | Django REST framework | 3.18.3 | No se usa |
| Datos | PostgreSQL | 19.0, del 19 de noviembre de 2026. La 18 va por la 18.7 | La 19 tiene tres semanas |

La regla que sale de aquí: la última versión no siempre es la compatible. El ticket del esqueleto comprueba que las elegidas funcionan juntas antes de fijarlas.

### Figma y su servidor MCP

Comprobado en la ayuda y en la documentación para desarrolladores de Figma, salvo lo que se indica. Las páginas no llevan fecha de actualización.

| Qué | Lo que dice Figma |
|---|---|
| Qué servidor escribe | Solo el remoto. El de escritorio no escribe en el lienzo |
| Quién puede escribir | Los planes Professional, Education, Organization y Enterprise, con permiso de edición en el archivo. El plan gratuito, Starter, no está en la lista |
| Con qué asiento | Con asiento Dev se escribe en los borradores propios. Para escribir fuera de los borradores hace falta asiento Full |
| Qué cuesta escribir | Está en beta y es gratis mientras dure. Figma avisa de que será de pago por uso, sin precio |
| Límite de lecturas | Asientos View y Collab, en cualquier plan: 20 llamadas al mes. Asientos Dev y Full en Professional: 200 al día y 10 por minuto. En el plan Starter la casilla de los asientos Dev y Full está vacía, y la página lo resume como «Starter plan (20 per month)» |
| Qué cuenta para el límite | Las herramientas que leen. Están exentas las que escriben, y Figma nombra cuatro como ejemplo: `create_new_file`, `generate_figma_design`, `add_code_connect_map` y `whoami`. La herramienta general de escritura, `use_figma`, no está en esa lista de ejemplos |
| Qué puede crear `use_figma` | Páginas, marcos, componentes, variantes, variables, estilos y texto, con auto layout |
| Qué no puede | Añadir imágenes por sí sola. Usar tipografías que solo están instaladas en el ordenador: tienen que estar subidas a la cuenta de Figma |
| Capturas | `get_screenshot` y `download_assets` son lecturas: cuentan para el límite |
| Precio del asiento en Professional | Full, 16 dólares al mes. Dev, 12. Collab, 3. La página tiene un selector entre pago mensual y anual y no dice a cuál corresponden esas cifras |

Qué implica, a falta de probarlo con la cuenta de David:

- **Con el plan gratuito, lo más probable es que no se pueda escribir.** La fuente del encargo decía que escribir fuera de los borradores exige asiento Full. Es cierto, y además la escritura entera aparece solo en los planes de pago.
- **El límite de lecturas del plan gratuito es de 20 al mes, no de 6.** La cifra de 6 sale en fuentes secundarias y en respuestas antiguas del foro.
- **`whoami` dice el plan y el asiento sin gastar lecturas.** Es la primera llamada de la prueba.

### Claude Code: sesiones de fondo

Comprobado en la documentación de Claude Code, salvo lo que se indica. Anthropic es quien hace la herramienta y el modelo que escribe este documento.

| Qué | Lo que dice la documentación |
|---|---|
| Sesiones de fondo en local | Se lanzan con `claude --bg` o desde la vista de agentes. Es una vista previa de investigación. Corren en la máquina, sobreviven a la suspensión y se paran al apagar. Antes de editar, la sesión se mueve a un worktree propio bajo `.claude/worktrees/` |
| Worktrees | `claude --worktree <nombre>` crea el worktree en una rama nueva que parte de la rama principal del remoto |
| Sin cabeza | `claude -p` ejecuta los hooks del proyecto, acepta un modo de permisos y un tope de turnos y de gasto, y con `--output-format json` devuelve el identificador de la sesión y el coste. No limpia el worktree al acabar |
| En la nube | `claude --cloud` lanza una sesión en la nube, que lee los hooks de `.claude/settings.json` del repositorio. Las dependencias se instalan con un script de preparación. La red está limitada por defecto. Sin comprobar: si puede levantar Docker o PostgreSQL, y cómo avisa al terminar |
| Hooks en un worktree | `CLAUDE_PROJECT_DIR` sigue apuntando a la raíz donde empezó la sesión. La ruta del worktree llega en el `cwd` de la entrada del hook |
| Avisos | El hook `Notification` salta cuando una sesión de fondo necesita algo o termina. La aplicación de escritorio manda una notificación del sistema |
| Cuántas a la vez | La documentación no pone límite. Dice que las sesiones de fondo gastan el uso de la suscripción igual que las interactivas |
| Transcripciones | Un fichero JSONL por sesión en `~/.claude/projects/` |
| Desde un issue | Una tarea programada en la nube puede dispararse cuando se etiqueta un issue. Cada evento abre una sesión nueva |

### Alojamiento, base de datos y servicios

Comprobado en la página de precios o en la documentación de cada proveedor, salvo lo que se indica.

| Servicio | Lo gratuito | La pega |
|---|---|---|
| Render, servicio web | 512 MB y 0,1 CPU. 750 horas de instancia al mes | Se duerme tras 15 minutos sin tráfico y tarda en torno a un minuto en despertar. El primer plan de pago son 7 dólares al mes |
| Render, PostgreSQL | 1 GB | Caduca a los 30 días de crearla, con 14 de gracia |
| Neon, PostgreSQL | Permanente y sin tarjeta. 1 GB por proyecto y 100 horas de cómputo al mes. Admite PostgreSQL de la 14 a la 19; la 18 es la que pone por defecto | Se suspende a los 5 minutos sin uso y despierta en unos cientos de milisegundos |
| Supabase, PostgreSQL | 500 MB | Pausa el proyecto tras una semana sin actividad |
| Google Cloud Run | 2 millones de peticiones, 180.000 segundos de vCPU y 360.000 GiB-segundo al mes | Exige una cuenta de facturación. Las cifras salen de la documentación de Google, sin fecha de 2026 |
| Fly.io | 1 dólar de crédito sin tarjeta, y 5 dólares de uso al mes con tarjeta | La misma página dice que toda organización necesita una tarjeta |
| Koyeb | Sin comprobar: la página de precios no enseña ninguna instancia web gratuita | El plan de pago empieza en 29 dólares al mes |
| Vercel, plan Hobby | 100 GB de transferencia y un millón de peticiones al mes | Sus términos lo limitan a uso personal o no comercial. No deja comprar más uso: si se pasa, pausa el proyecto |
| Cloudflare | 100.000 peticiones al día en Workers. Los ficheros estáticos son gratis y sin límite | 10 ms de CPU por petición. Sin comprobar que Python en Workers admita un controlador de PostgreSQL |
| Resend, correo | 3.000 correos al mes, 100 al día, 3 dominios | Sin un dominio propio verificado solo entrega a la dirección de la cuenta |
| Resend, por SMTP | Lo ofrece, con la clave de la API como contraseña | Pide igualmente un dominio verificado. Verificarlo exige dos registros en el DNS y tarda entre 15 minutos y 72 horas |
| Gmail, cuenta personal, por SMTP | 500 correos al día, a cualquier destinatario | Exige la verificación en dos pasos y una contraseña de aplicación. La ayuda de Google dice que esas contraseñas «no se recomiendan» |
| Un dominio propio | No hay opción gratuita | Precios al año de un registrador, leídos de su API pública el 7 de diciembre: `.eu` 5,88 dólares; `.org` 7,98 el primer año y 11,84 después; `.app` y `.dev` 8,75 el primer año y 14,93 y 12,87 después; `.com` 11,81; `.band` 15,96 el primer año y 28,32 después. Ese registrador no vende `.es` |
| Brevo, correo | Secundario: 300 correos al día, con el pie de Brevo | La página de precios no se pudo leer |
| Twilio Verify, SMS | Solo la prueba | 0,05 dólares por verificación correcta más el SMS. Un SMS a España cuesta 0,0875 dólares. La suma, unos 0,14 dólares por verificación, es una cuenta de esta sesión, no una cifra de Twilio |
| GitHub | 2.000 minutos de Actions al mes en repositorios privados. En públicos, los ejecutores estándar son gratis | Las reglas de rama no existen en privados del plan gratuito. Secundario: GitHub Pro cuesta 4 dólares al mes |

## Calendario, capacidad y doble vía

### Disponibilidad de David

Lo dijo David en la pregunta 23. Declarado: es lo que prevé, no lo que ha ocurrido.

- **Trabaja en esto todos los días,** también los fines de semana y el festivo del 8, salvo los festivos de Navidad.
- **Entre 6 y 8 horas diarias,** «quizás», si otras obligaciones no le interrumpen. No son previsibles: cuando llegan, ese día cae entero o en parte.
- **Los festivos de Navidad son el 24 y el 25.** Lo supuso Fable en la pregunta 24 y David no lo corrigió.

Qué implica:

- **El cuello de botella deja de ser el tiempo de David.** Con la apuesta de Fable, 44 horas en total, lo era. Con 6 horas diarias pasan a serlo el orden de las dependencias, el uso de la suscripción que gastan las sesiones de fondo y la calidad de la revisión.
- **El plan no se hace con el mejor caso.** Se planifica con 5 horas diarias y lo que pase de ahí es margen.
- **Un día interrumpido no para la vía de fondo.** Los tickets de fondo no esperan a David; se acumulan PRs por revisar.

### Capacidad de la vía de fondo

Lo dijo David en la pregunta 26.

- **La suscripción es Max, hasta el 31 de diciembre.** Nunca ha tocado el límite semanal. Vivido.
- **Cada sesión de fondo corre con el ajuste de modelo y de esfuerzo más barato que no pierda calidad.** No hay un modelo fijo: se elige por tipo de ticket.
- **Corren a la vez tantas sesiones como permitan dos límites:** el hardware y lo que el plan deje paralelizar.
- **La condición que puso David:** un buen entorno de agentes en el proyecto, con mucho determinismo en hooks y scripts y reglas muy claras en `AGENTS.md`.

Qué implica:

- **El hardware es el límite más bajo.** Con 8 GB de memoria, cada sesión que lanza tests, un navegador sin cabeza y PostgreSQL en Docker pesa. Cuántas caben se mide en el bloque 7; las sesiones en la nube no gastan esa memoria.
- **Después del 31 no hay capacidad de fondo asegurada.** Lo que se aplace a enero no cuenta con ella.
- **El ajuste de modelo se decide con datos.** El registro de ejecuciones guarda el coste y el retrabajo de cada ticket, y con eso se corrige.

### Hitos

David los aceptó «como punto de partida» en la pregunta 24. Si caben lo dice la estimación, y entonces se corrigen aquí.

| Hito | Fecha | Se comprueba con |
|---|---|---|
| Tickets publicados | Martes 8 | La especificación y los tickets están en GitHub Issues |
| Entorno listo | Jueves 10 | Una sesión de fondo abre sola un PR con la CI en verde, en TypeScript y en Python |
| Esqueleto desplegado | Sábado 12 | Una dirección pública con web, API y base de datos. La migración la aplica el pipeline |
| La hoja cabe | Jueves 17 | Crear la hoja, las bandas, las piezas, quién pone cada una y la lista de carga |
| Del «se busca» al trato | Martes 22 | Publicar, responder sin identificarse, elegir, identificarse y cerrar |
| Núcleo completo | Domingo 27 | Reconfirmación, resultado, lista de conciertos, sin cobertura y el concierto de ejemplo |
| Congelación | Lunes 28 | Desde aquí solo arreglos, revisión de accesibilidad a mano y el vídeo de la demo |
| Demo | Jueves 31 | Los diez criterios de `03-solucion.md`. La demo es un vídeo (pregunta 284) |

- **El margen son tres días.** Del 28 al 30 se arregla, no se construye.
- **El 24 y el 25 no cuentan.** Si un hito anterior se retrasa, no se recupera en esos dos días.
- **El camino de Alicante va primero (pregunta 156, 15 de diciembre).** Lo que hace falta para reconstruir Alicante de la hoja al resultado, el criterio 2 de `03-solucion.md`, va antes que el resto: la identidad (#59), la hoja (#61, #62, #63 y #66), el «se busca» (#65, #67 y #70), el trato (#72, #73, #74 y #75) y la consulta sin cobertura (#76). Quedan detrás copiar una hoja (#64), la lista de conciertos y la gira (#68), el tablón (#71), cancelar un trato (#78), no perder lo escrito (#79), el mensaje a mano (#84) y el concierto de ejemplo (#80). Si algo más tiene que caer, cae antes la gira, el criterio 4, que el trato. Aceptado «de momento»: se revisa el martes 22, con el hito «Del «se busca» al trato». El tablón cayó el lunes 21 (pregunta 212). Revisado el martes 22 (pregunta 249): caen copiar una hoja (#64), cancelar un trato (#78), no perder lo escrito (#79), el mensaje a mano (#84) y la entrada al «se busca» desde la pieza como su foto (#343 y #344). Están en la «Lista cerrada», con su sustituto, y en el #137. La lista de conciertos (#68) y el concierto de ejemplo (#80) siguen dentro. La gira cayó ese mismo día (pregunta 250).

### Doble vía, primer reparto

Es el reparto de la pregunta 24. El definitivo sale del desglose de tickets.

| Semana | Vía de fondo: agentes | Primer plano: David y Fable |
|---|---|---|
| Del 7 al 13 | Entorno de agentes, CI, esqueleto y despliegue | Cerrar esta sesión, cuentas de alojamiento, prueba de Figma, tokens y diseño de los componentes UI |
| Del 14 al 20 | Paquete del sistema de diseño, API de la hoja y del «se busca», pantallas de la hoja | Diseño de la hoja, del «se busca» y del trato. Tickets de David. Revisión de PRs |
| Del 21 al 27 | Trato, reconfirmación, resultado, lista de conciertos y consulta sin cobertura | Diseño de lo que quede y de la tarjeta del «se busca» |
| Del 28 al 31 | Solo arreglos | Accesibilidad con teclado y lector de pantalla, y el vídeo de la demo |

La regla que ordena los tickets: en todo momento hay trabajo de fondo que no depende de lo que se está diseñando o decidiendo en primer plano.

## Estimación y alcance cerrado

Propuesta de Fable, que David aceptó «de momento» en la pregunta 27. Todas las cifras de esta sección son estimaciones de Fable. Supuesto: no hay nada medido en este repositorio.

### Con qué se mide

- **La vía de fondo se mide en tickets de agente.** Un ticket cabe en un contexto limpio y acaba en un PR. Tres tamaños: pequeño, mediano y grande. Un ticket grande se parte en dos al hacer el desglose.
- **No se estiman horas de agente.** La única referencia medida son dos ejecuciones del repositorio anterior de David, que duraron 5 y 53 minutos. Comprobado en su registro; son dos casos y de otro tipo de trabajo.
- **El primer plano se mide en horas de David.**
- **Lo que limita no es el total, sino la cadena de dependencias.** Las sesiones de fondo corren en paralelo, pero la hoja va antes que el «se busca», y el «se busca» antes que el trato.
- **La estimación supone el stack de la hipótesis de trabajo.** Si el bloque 3 la cambia, se corrige aquí.

### El núcleo, medido

| Área | Qué incluye | Tickets de agente | Horas de David |
|---|---|---|---|
| Entorno de agentes | Monorepo, `AGENTS.md`, formato, lint, tipos y tests en los dos lenguajes, hooks, CI, guardas, lanzador de sesiones y registro. Con la condición del servidor: protección de las especificaciones, tests de mutación sobre la autorización y ensayo de cada migración con su vuelta atrás | 9 | 3, la revisión a fondo de hooks y permisos |
| Esqueleto desplegado | API, web y paquete de diseño vacíos pero conectados, base de datos, despliegue desde la CI | 5 | 2, cuentas y secretos |
| Componentes UI del sistema de diseño | Tokens en dos capas con dos temas y unos once componentes. Sin ticket propio desde el 8 de diciembre: cada componente nace dentro del ticket de la pantalla que lo usa | 0 | 10 de diseño |
| Identidad y autorización | Comprobar la identidad, sesiones y permisos sobre cada hoja y cada trato, contra la matriz de autorización | 3 | En «Especificaciones del servidor» |
| 1. Hoja del concierto | Crear la hoja, bandas, piezas, quién pone cada una, «nos vale» o «traemos lo nuestro», lista de carga y vista del día | 5 | 2,5 de diseño |
| 2 y 3. «Se busca» y respuesta | Publicar con fecha límite y plan B, página pública con vista previa, responder sin identificarse | 4 | 1,5 de diseño |
| 4, 5 y 6. Trato | Elegir, cerrar con las dos partes identificadas, reconfirmar con los horarios y marcar el resultado | 5 | 1,5 de diseño |
| 8. Lista de tus conciertos | Lo cubierto y lo abierto en cada uno | 1 | 0,5 de diseño |
| 7. Consulta sin cobertura | Aplicación instalable, lectura de lo ya abierto, aviso y hora de la última actualización | 2 | 1,5, con la prueba en dos móviles |
| Concierto de ejemplo y demo | Datos de ejemplo permanentes y ensayo | 1 | 3 |
| Accesibilidad a mano | Teclado, lector de pantalla, los dos temas, 320 px y texto al 200 % | 0 | 4 |
| Revisión de PRs | Unos 45, a 20 minutos | 0 | 15 |
| Eventos | Una tabla de eventos y tres consultas. Puerta de aprendizaje: se puede aplazar | 1 | En «Especificaciones del servidor» |
| Especificaciones del servidor | La matriz de autorización, las migraciones con datos, lo que enseña la página pública, los resultados de las consultas de eventos y los mutantes vivos de la autorización. Las escribe Fable en primer plano y las revisa David | 0 | De 4 a 6 |
| Decisiones abiertas con fecha | Textos, nombres y plazos por defecto | 0 | 3 |
| **Total** | | **Unos 36** | **Unas 55** |

- **Las horas de David caben.** 55 horas, y 72 con un 30 % de imprevistos, frente a las 105 que dan 21 días a 5 horas.
- **La condición del servidor cambia el reparto.** David pasa de escribir cuatro o cinco tickets de Python, que Fable había supuesto en 16 horas, a revisar las especificaciones que escribe Fable, entre 4 y 6. A cambio hay cinco tickets de agente más: tres de entorno, uno de autorización y uno de eventos.
- **Hay una fecha nueva: la matriz de autorización, el sábado 12.** Se escribe en primer plano, la aprueba David y bloquea el ticket de identidad. Las tres piezas nuevas del entorno corren en paralelo y no alargan el camino.
- **El camino crítico no tiene holgura.** Entorno, dos días. Esqueleto, dos. Identidad, uno y medio. Hoja, tres. «Se busca», dos y medio. Trato, tres. Cierre, uno y medio. Son quince días y medio desde el miércoles 9: acaba el 26 o el 27, sin contar el 24 ni el 25. Es la fecha del hito «núcleo completo». El margen son solo los tres días de congelación.
- **El diseño tiene que ir un día por delante de la interfaz** durante todo el camino. Si se retrasa, las pantallas esperan y el backend no.

### Lo que caía si no cabía, medido

El orden se acordó en `03-solucion.md` sin medir.

| Orden | Qué | Lo que cuesta | ¿Alarga el camino crítico? |
|---|---|---|---|
| 1 | El aval visible | Un campo en la respuesta y una línea en el trato, dentro de tickets que ya existen | No |
| 2 | El tablón por ciudad | Un ticket mediano y media hora de diseño: una página pública con la lista de una ciudad | No |
| 3 | Agrupar las hojas en una gira | Un ticket pequeño, se creyó al medir: se dio por hecho que la gira estaba en el modelo desde el principio, por el ADR 0003. No lo está (pregunta 250): pide una migración, cambios en la API y elegirla en dos formularios | No |
| 4 | El equipo de la banda guardado y reutilizable | Dos tickets, uno grande, y una decisión de modelo sin resolver: de quién es el equipo guardado de una banda cuyos músicos no se identifican | Sí: toca la hoja |
| 5 | Los avisos automáticos | Los avisos por evento, un ticket mediano. Los recordatorios por fecha, dos tickets y un programador de tareas que el alojamiento gratuito no da | Los recordatorios, sí |

Qué se ve al medir:

- **El orden acordado cae al revés que el coste.** Lo primero que cae es casi gratis, y lo último es lo más caro. Aplicarlo tal cual quitaría el aval, el tablón y la gira, que juntos cuestan menos que el equipo guardado solo.
- **El tablón está en el guion de la demo.** En el segundo 40, quien alquila encuentra el «se busca» en el tablón de su ciudad.
- **Por eso la propuesta no sigue el orden.** Es una desviación de lo acordado y la decide David.

### Lista cerrada

Aceptada por David en la pregunta 27: «de momento sí». Se revisa al cumplirse cada hito; si uno se retrasa, lo primero que cae es lo que esta tabla dice.

| Pieza | Qué pasa | Sustituto si cae |
|---|---|---|
| Las ocho piezas del núcleo | Entran | |
| 1. El aval visible | Entra, como un campo | |
| 2. El tablón por ciudad | Cayó el lunes 21 de diciembre, por la pregunta 212: el hito «del «se busca» al trato» no llegaba cumplido al martes 22. No entra en la entrega del 31 y es condición para abrir el producto a desconocidos (#137) | Cada «se busca» sigue teniendo su página pública y su enlace |
| 3. Agrupar las hojas en una gira | Cayó el martes 22 de diciembre, por la pregunta 250: la gira no está en el modelo. No entra en la entrega del 31 y está en el #137 | La lista de conciertos, por fecha y sin agrupar (#68) |
| 4. El equipo guardado y reutilizable | Cae | Copiar una hoja anterior, que cayó también el martes 22 de diciembre (#64, pregunta 249): la hoja se crea desde cero |
| 5. Los avisos automáticos | Cambió en la pregunta 37. Entran los que salen de un hecho, por correo. Siguen fuera los que salen de una fecha, salvo el de la fecha límite vencida | El estado se calcula al abrir. El mensaje con enlace para enviarlo a mano cayó el martes 22 de diciembre (#84, pregunta 249): quedan los correos, que salen solos. Está construido en la PR #528, que no se fusiona antes de grabar el vídeo |
| Cancelar un trato | Cayó el martes 22 de diciembre (#78, pregunta 249). No entra en la entrega del 31 y está en el #137. Está construido en la PR #527, que no se fusiona antes de grabar el vídeo | Se llama por teléfono. Un trato sin reconfirmar a tiempo se cancela solo (#74) |
| No perder lo escrito al guardar sin conexión | Cayó el martes 22 de diciembre (#79, pregunta 249). No entra en la entrega del 31 y está en el #137 | El aviso «Sin conexión» del #76 lo dice antes de escribir |
| La entrada al «se busca» desde la pieza, como su foto | Cayó el martes 22 de diciembre (#343 y #344, pregunta 249). No entra en la entrega del 31 y está en el #137 | El botón «Ver el «se busca»» que construyó el #327 |
| El producto en inglés | No entra. Lo decidió David en la pregunta 34. Los textos sí van en un fichero por idioma desde el primer ticket de interfaz | Es candidato a la primera iteración después del 31 |

### Qué pide el producto y qué se deja fuera

Decidido en la pregunta 196. La gente acaba haciendo el trabajo como sea: con el producto bien usado, mal usado o con otras herramientas, como el teléfono o WhatsApp. Lo que hay que decidir es cuánto importa, en el MVP, que lo haga dentro y que los datos se queden dentro.

El criterio: algo ocurre dentro del producto solo si cumple al menos una de estas tres.

1. **Es el registro en el que se apoya la otra parte.** El trato tiene que decir la verdad: la pieza, las horas y si sigue en pie.
2. **Alimenta lo que mide el MVP.** Lo que mide está en `03-solucion.md`, en «Lo que se mide después».
3. **No se puede reconstruir después.** El resultado del trato y sus motivos (pregunta 193).

Todo lo demás es coordinación: acusar recibo, «llego media hora tarde», pactar una entrega. Se acepta fuera del producto, donde WhatsApp lo hace mejor de lo que lo haría el MVP. El producto no pide al usuario un gesto que no cumpla ninguna de las tres.

Vale para todo lo que el producto pida al usuario, no solo para un caso. Su primera aplicación es la pregunta 197.

## Stack y arquitectura

En curso: es el bloque 3 y se pregunta pieza a pieza.

### La web: Next.js, que solo presenta

Decidido en la pregunta 28. El razonamiento está en `docs/adr/0004-next-solo-presenta.md`.

- **La web es Next.js.** David: no React a secas, «porque queremos exprimir SSR y todo lo demás, porque queremos SEO». Fable había apostado contra Next.js antes de oír sus reservas, y cambió de apuesta al comprobar los datos.
- **Next.js solo presenta.** Ni lógica de negocio, ni acceso a la base de datos, ni acciones de servidor. Todo dato pasa por la API de FastAPI.
- **Solo lo público se renderiza en servidor:** el «se busca» y el tablón, con caché. Las pantallas con sesión leen de la API desde el navegador.
- **El navegador solo habla con el dominio de la web.** Next.js reenvía las llamadas a la API.
- **La hoja del concierto no es pública.** David habló de «hojas públicas»; en el glosario lo público son el «se busca» y el tablón. La hoja lleva la dirección, el contacto y los teléfonos, se abre con su enlace y no se ofrece a los buscadores.

David confirmó la primera condición y preguntó por la tercera. La segunda y la cuarta no las objetó.

#### Leer sin cobertura con Next.js

Es la tercera condición, y David pidió que se la explicaran.

Qué se quiere conseguir, cómo se hace y lo que dio la prueba temprana está en `docs/agents/offline.md`, desde el 17 de diciembre (pregunta 170).

- **Qué no está comprobado.** Que funcione con esta combinación exacta de versiones en cuatro casos: recargar sin señal una hoja ya abierta, pasar de la lista a una hoja y a su trato, abrir lo guardado después de un despliegue nuevo, y hacerlo en el navegador de un iPhone.

Qué se hace con esa duda:

- **Se prueba lo primero, no lo último.** Un ticket pequeño sobre el esqueleto desplegado comprueba los cuatro casos antes del viernes 11.
- **Si falla, no se descarta Next.js.** La consulta sin cobertura pasa a ser una sola página estática, guardada de antemano, que lee lo que el dispositivo tiene guardado y enseña la hoja, la lista de carga y el trato. No depende de guardar cada dirección visitada.
- **Volver a una aplicación sin Next.js queda como último recurso,** solo si esa página tampoco funciona. Fable lo había planteado como la primera salida y lo corrigió.

#### Lo que dio la prueba temprana

Está en `docs/agents/offline.md`. Aquí queda lo que comprueba David. El caso 3 sobre lo desplegado lo comprobó el 15 de diciembre y funciona. El caso 4 queda sin probar: no hay iPhone, ni lo habrá a corto ni a medio plazo (pregunta 214), y está en el #137.

**Lo que comprueba David: el caso 4, y el 3 sobre lo desplegado.** En el iPhone, con Safari, después de que se despliegue esta PR:

1. Borrar los datos de la web en Safari, para empezar como alguien que nunca la abrió.
2. Abrir la pantalla con sesión, `/ejemplo/con-sesion`, y esperar a «La API responde.».
3. Tocar «Ver la página pública».
4. Poner el modo avión y recargar. Tiene que verse «Estado de la API» y «La API responde.». Es el caso 1.
5. Tocar «Ver la pantalla con sesión». Tiene que verse lo mismo. Es el caso 2.
6. Quitar el modo avión. Tras el siguiente despliegue, abrir solo la página pública, poner el modo avión y escribir la dirección de la pantalla con sesión. Tiene que abrirse. Es el caso 3. Dos condiciones, o el resultado no prueba nada:
   - **El despliegue tiene que cambiar algo de la web.** Dos compilaciones del mismo código dan los mismos nombres de fichero, así que un despliegue que no la cambie no prueba nada.
   - **Se hace antes de 24 horas desde el paso 2.** Pasado ese tiempo, lo guardado ya ha caducado.

### El acceso a datos: SQL a mano

Decidido en la pregunta 29. El razonamiento está en `docs/adr/0005-sql-a-mano-sin-orm.md`.

- **psycopg con las consultas escritas a mano,** en una capa fina de repositorios. Sin ORM.
- **Migraciones de Alembic escritas a mano,** cada una con su vuelta atrás, que la CI ensaya.
- **El ORM puede venir más tarde.** Lo dijo David: si todo se vuelve más complejo. Hoy ve el producto como «unos pocos CRUD» con pocos endpoints.
- **El matiz de Fable.** Son en torno a una docena de tablas y una treintena de operaciones, cada una corta. Estimación de Fable, sin modelo de datos escrito todavía. La dificultad no está en las consultas sino en las reglas: los estados de un trato, los plazos y quién puede hacer qué. Esas reglas van en un módulo propio, sin SQL dentro.

### Dónde se despliega

Decidido en la pregunta 30: coste cero. David: «sí, coste cero». Las cifras de cada plan están en «Alojamiento, base de datos y servicios».

| Pieza | Servicio | Plan gratuito | La pega |
|---|---|---|---|
| Web | Vercel | Hobby. Siempre encendido | Sus términos lo limitan a uso personal o no comercial |
| API | Render | 750 horas de instancia al mes | Se duerme tras 15 minutos sin tráfico y tarda en torno a un minuto en despertar |
| Base de datos | Neon, PostgreSQL 18 | Permanente y sin tarjeta | Se suspende a los 5 minutos y despierta en unos cientos de milisegundos |

Las tres cuentas las crea David, en un ticket suyo para el jueves 10.

#### El minuto que tarda en despertar la API

Es la única pega seria. David preguntó, antes de contestar, si lo que se plantea es un patrón limpio, si es habitual en proyectos profesionales y si escala sin deshacer apaños. La respuesta, medida a medida:

| Medida | Qué es | ¿Se haría igual con la API siempre encendida? | Qué habría que deshacer al pagar |
|---|---|---|---|
| Las páginas públicas salen de la caché de Next.js y se regeneran en segundo plano | Patrón estándar | Sí: es lo que las hace ligeras | Nada |
| Las pantallas con sesión enseñan lo guardado mientras llega lo nuevo | Patrón estándar, y TanStack Query lo trae hecho | Sí: es la misma pieza que la consulta sin cobertura | Nada |
| Abrir cualquier página despierta la API con una petición de fondo | Parche del plan gratuito | No | Una línea. Si se queda, no hace daño |

Lo que sigue es criterio de Fable, no un dato comprobado:

- **Qué no es habitual en un proyecto profesional:** el plan que se duerme. Un minuto de espera no se acepta en un producto con usuarios; ahí se paga una instancia siempre encendida.
- **Qué sí es habitual:** todo lo demás. Una API que no guarda estado en memoria, un PostgreSQL gestionado y páginas públicas servidas desde caché.
- **Cómo escala:** cambiando de plan, sin tocar código. El plan de pago de Render usa el mismo despliegue. Y la API es una aplicación de Python corriente, que se puede llevar a otro proveedor cambiando solo la configuración del despliegue.

Lo que las tres medidas no tapan:

- **Quien llega en frío y actúa en menos de un minuto.** Por ejemplo, quien entra directo a identificarse. Espera, y la pantalla tiene que decírselo. Ese estado de espera hace falta de todos modos para una red lenta.
- **La vista previa al compartir.** Si la página de un «se busca» no está en caché cuando alguien pega el enlace en un chat, generarla exige la API, y quien pide la vista previa no va a esperar un minuto. Por eso la página se genera al publicar o al editar el «se busca», cuando la API está despierta por fuerza. Sin comprobar: cuánto espera cada aplicación de mensajería.

Lo que no se propone: un programa externo que llame a la API cada pocos minutos para que nunca se duerma. Es el apaño habitual con este plan. Sin comprobar que las condiciones de Render lo permitan.

La salida si no basta: el primer plan de pago de Render para el servicio de la API, 7 dólares al mes. Compra una sola cosa: que la API no se duerma. La web y la base de datos seguirían gratis.

- **Para la demo no se pagan** (pregunta 284): es un vídeo grabado en local, y nadie ve la espera.
- **Decisión abierta:** pagar o no esos 7 dólares al abrir el producto.
- **Fecha tope:** antes de que use el producto alguien que no sea David. Está en el #137.
- **Sin comprobar:** si Render cobra el mes entero o el tiempo de uso, y cómo se cancela. Se comprueba antes de decidir.

### La arquitectura por dentro

Decidido en la pregunta 31. David la cerró después de varias rondas de preguntas, que están en el rastro. El razonamiento está en `docs/adr/0006-fastapi-y-no-django.md` y en `docs/adr/0007-hexagonal-en-el-servidor-capas-en-la-web.md`.

David abrió el tema con cinco preguntas: si se hace arquitectura hexagonal, si en la web, en el servidor o en los dos, si los frameworks elegidos lo permiten, por qué FastAPI y por qué no Django.

#### En el servidor: hexagonal, en su versión corta

Tres zonas, y una regla sobre quién puede importar a quién. Los nombres definitivos dependen del idioma del código, que aún no se ha preguntado.

| Zona | Qué contiene | Qué puede importar |
|---|---|---|
| Dominio | Las reglas: los estados de un trato, los plazos y quién puede hacer qué. Funciones y datos sin efectos | Solo la biblioteca estándar de Python |
| Aplicación | Un caso de uso por operación. Cada uno hace lo mismo: comprueba el permiso, aplica la regla y guarda | El dominio y los puertos |
| Adaptadores | De entrada, las rutas de FastAPI. De salida, los repositorios con su SQL, el correo y el reloj | Todo lo anterior |

- **Los puertos** son lo que la aplicación necesita de fuera, declarado como un tipo: los repositorios, el correo y el reloj.
- **La regla se comprueba en la CI,** con `import-linter`. Un agente que meta SQL en el dominio, o una regla en una ruta, no pasa.
- **Por qué compensa aquí.** La dificultad está en las reglas, y esta forma las deja solas, sin framework ni base de datos alrededor. Es el módulo que comprueban la matriz de autorización y los tests de mutación, y el que David tiene que saber explicar y cambiar.
- **Por qué hay un caso de uso aunque la operación sea un CRUD.** Porque toda operación tiene que comprobar un permiso, y así hay un solo sitio donde se comprueba.
- **Cumple una promesa ya escrita.** El ADR 0005 dice que cambiar a un ORM solo tocaría los repositorios. El puerto es lo que lo hace cierto.

Lo que queda fuera, por tamaño:

- **Repositorios falsos en memoria.** Los casos de uso se prueban contra un PostgreSQL de verdad. Un repositorio falso no ejecuta el SQL, que es justo lo que se quiso tener a la vista. Solo el correo y el reloj tienen una versión de prueba.
- **Una clase por caso de uso, un contenedor de dependencias, buses de comandos o eventos de dominio.** Los casos de uso son funciones, y las dependencias las monta FastAPI.

#### En la web: cuatro papeles y una regla, sin puertos

La primera propuesta de Fable decía solo «en la web, no», con tres fronteras. David no lo vio claro: la web necesita orden más allá de las carpetas por recorrido, del Atomic Design en los componentes sin lógica y de las carpetas del router, sin llegar a una arquitectura hexagonal completa en el front. Pidió una revisión de arquitectura, y esta es la propuesta rehecha.

El diagnóstico:

- **Esas tres cosas dicen dónde va cada fichero.** No dicen quién puede conocer a quién, ni dónde vive cada tipo de lógica y de estado. Ese es el orden que falta.
- **La web no tiene reglas de negocio, pero sí lógica propia:** qué se enseña para cada estado y cuánto falta para una fecha límite, los formularios, los datos guardados para leer sin cobertura, y el salto de identidad a mitad de un recorrido. Nada de eso es dominio, y todo necesita un sitio.
- **El puerto ya existe y está escrito: es el contrato OpenAPI.** No hace falta declarar otro encima a mano.

Dentro de cada recorrido, cuatro papeles. Los nombres definitivos dependen del idioma del código.

| Papel | Qué hace | Qué no puede hacer |
|---|---|---|
| Datos | Es el único que conoce la API: las llamadas con sus tipos generados, las claves de la caché y qué se guarda en el dispositivo | Pintar nada |
| Modelo | TypeScript sin React: convierte el dato de la API en lo que enseña la pantalla, y valida los formularios | Importar React o llamar a la red |
| Vistas | Componentes que lo reciben todo por propiedades, con una historia de Storybook por estado | Pedir datos |
| Pantalla | Junta los otros tres. Es el único sitio con hooks de datos | Tener lógica propia |

- **Las carpetas del router quedan finas:** leen la dirección, eligen la pantalla y, en las páginas públicas, piden el dato en el servidor y pintan la misma vista.
- **La regla de importación,** comprobada con ESLint: la ruta importa a la pantalla; la pantalla, a datos, modelo y vistas; las vistas, al modelo y a los componentes UI del sistema de diseño; el modelo, a nadie. Un recorrido no importa las tripas de otro.
- **Los papeles aparecen cuando hacen falta.** Una pantalla sin datos no tiene papel de datos. La regla de importación sí vale siempre.

Cómo queda en carpetas. Los nombres son ilustrativos: el idioma del código aún no se ha preguntado.

```
apps/web/
  app/                    rutas de Next.js, finas
  src/
    features/             un recorrido por carpeta
      hoja/
        data/             llamadas a la API con sus tipos y hooks de consulta
        model/            TypeScript sin React: del dato a lo que se enseña
        views/            componentes por propiedades, con sus historias
        HojaScreen.tsx    junta data, model y views
        index.ts          lo único que pueden importar los demás
      se-busca/
      trato/
    shared/
      api/                cliente generado del contrato OpenAPI
      lib/                utilidades puras, un fichero por tema
packages/ui/              componentes UI del sistema de diseño
```

Las tres piezas que David ya daba por hechas tienen cada una su sitio: los recorridos en `features/`, el Atomic Design en `packages/ui/` y el router en `app/`. Lo nuevo son las capas dentro de cada recorrido y la regla de importación.

Un ejemplo, abrir una hoja:

1. La ruta lee el identificador de la dirección y monta la pantalla.
2. La pantalla pide la hoja a `data/`, que la trae de la API o de lo guardado en el dispositivo.
3. La pantalla pasa el dato a una función de `model/`, que devuelve lo que se enseña: el estado con su palabra y su forma, los días que faltan para la fecha límite y los botones que salen de las acciones permitidas.
4. La pantalla pinta la vista de `views/` con ese resultado. La vista está hecha con piezas de `packages/ui/`.

Dónde van los hooks y las utilidades. Lo preguntó David. Un hook es un mecanismo, no una capa: va donde va lo que toca.

| Qué es | Dónde va |
|---|---|
| Un hook que pide o cambia datos del servidor | En `data/` del recorrido |
| Un hook que coordina una pantalla: junta datos, modelo y estado local | Junto a la pantalla |
| Un hook de comportamiento de interfaz, sin datos | Junto a su vista. Si es de un componente UI del sistema de diseño, en `packages/ui/` |
| Un hook que usan varios recorridos, como la sesión o saber si hay red | En `shared/` |
| Una utilidad pura | Nace junto a quien la usa. Sube a `shared/lib/` cuando la necesita un segundo recorrido |

- **`model/` no tiene hooks:** es TypeScript sin React. Si una lógica necesita estado de React, el hook vive junto a la pantalla y llama a funciones puras del modelo.
- **`shared/lib/` se ordena por tema,** con un fichero para fechas y otro para textos. No hay un fichero `utils` ni una carpeta `helpers`; lo comprueba el lint.
- **`shared/` no importa de ningún recorrido.**

Dónde vive cada estado:

| Estado | Dónde vive |
|---|---|
| Lo que viene del servidor | En TanStack Query, y solo ahí. Sin almacén global |
| Qué se está mirando y con qué filtros | En la dirección |
| Un formulario a medias | En el formulario, con un borrador guardado si el salto de identidad lo interrumpe |
| Abierto o cerrado, pestaña activa | En el componente |
| Quién soy | En una consulta más: la sesión |

Cómo se prueba, sin interfaces escritas a mano:

- **El modelo,** sin pruebas propias: lo cubre la prueba de la pantalla (pregunta 220).
- **Las vistas,** en Storybook y por propiedades: cada estado es una historia, sin simular la red. De momento: se quitarán cuando el producto arranque en local con su base de datos de desarrollo (pregunta 208).
- **Las pantallas,** con la red simulada a nivel de HTTP, contra el contrato.

Lo que queda fuera: puertos, casos de uso, entidades y objetos de valor en el front, traductores entre el dato de la API y una entidad propia, y un almacén global.

- **Para que el modelo no acabe decidiendo permisos, la API dice qué se puede hacer.** Cada trato, hoja o «se busca» llega con las acciones que quien lo mira tiene permitidas. La web enseña u oculta botones con ese dato. Si una función del modelo decide si alguien puede hacer algo, está en el lado equivocado.
- **Lo que cuesta:** más ficheros por pantalla que con una carpeta suelta, y el riesgo de que el modelo se vuelva un cajón de sastre.
- **Cuándo se revisa:** si la web empieza a escribir sin cobertura y a sincronizar después, o si aparece un segundo servidor. Hoy sin cobertura solo se lee.
- **Qué se deja para el bloque 6:** los niveles del Atomic Design y qué es un componente UI del sistema de diseño frente a una vista de un recorrido.

#### Cortes verticales y pruebas de fuera adentro

David preguntó si esto es un corte vertical en la web y si las pruebas irán de fuera adentro, que es la forma de probar que ya conoce. Sí a las dos.

El corte vertical, en dos sentidos:

- **En el código,** cada recorrido es una carpeta con todas sus capas. Dentro del corte sigue habiendo capas, y lo compartido es horizontal por naturaleza: los componentes UI del sistema de diseño y `shared/`.
- **En los tickets,** cada uno entrega un comportamiento visible que cruza el sistema entero, del SQL a la pantalla. Cuando el diseño aún no está, el corte se parte en dos tickets, primero el servidor y después la web, para que la vía de fondo no espere. Se concreta en el bloque 8.

Las pruebas de fuera adentro, en los dos lados:

| Lado | La prueba de fuera, que se escribe antes que el código | La prueba de dentro, solo donde la lógica es densa |
|---|---|---|
| Web | La de la página, como la usa una persona: vive junto a la página de su dirección y la pinta (pregunta 201). Se localiza por rol y nombre accesible, con la red simulada a nivel de HTTP. Vitest, Testing Library y MSW | Ninguna en `model/` (pregunta 220). Los componentes UI del paquete tienen las suyas |
| Servidor | La de la ruta HTTP contra un PostgreSQL de verdad. Las especificaciones ejecutables son de este tipo | Tests unitarios de las reglas del dominio |
| Sistema | Unas pocas pruebas de Playwright sobre lo desplegado, con el guion de la demo | |

- **No hay tests por capa por sistema.** Una capa tiene tests propios cuando la prueba de fuera no alcanza a cubrir sus combinaciones.
- **Storybook prueba piezas; la prueba de fuera adentro prueba recorridos.** Los componentes UI y las vistas tienen su historia por estado, con accesibilidad e interacción. La página tiene su prueba de fuera.
- **Localizar por rol hace de la accesibilidad un requisito de las pruebas.** Lo que no es accesible no se puede probar como lo usa una persona.
- **Cómo se obliga a un agente a escribir primero la prueba, y a localizar por rol,** se decide en el bloque 7.

#### La estrategia de pruebas del servidor

David preguntó por ella y dio la suya: unitarios para hacer TDD de los módulos según se construyen, integración, que es la mayoría, para el caso de uso entero, y las pruebas de extremo a extremo en el front, con la CI. La propuesta de Fable coincide casi entera y añade dos matices. David: «sí a todo», con un cambio en dónde corren las pruebas de extremo a extremo.

| Nivel | Qué prueba | Contra qué corre |
|---|---|---|
| Unitarias del dominio | Las reglas: la matriz de permisos, los cambios de estado de un trato y los plazos, con el reloj fijado. Son tablas de casos | Nada: funciones puras |
| Integración del caso de uso | El comportamiento entero, entrando por la ruta HTTP. Una por cada criterio del ticket. Es el grueso del trabajo de pruebas | Un PostgreSQL de verdad en Docker. Solo el correo y el reloj son de prueba |
| Repositorio, solo en consultas densas | Sustituida por la pregunta 69: no hay pruebas de repositorio. El listado del tablón se prueba por su ruta, y las tres consultas de eventos, con su especificación | |
| Migraciones | Cada una sube y baja. Las que mueven datos, con datos cargados antes | Un PostgreSQL de verdad |
| Contrato | Que el esquema OpenAPI guardado es el que genera el código. Si cambia y la web no, falla su compilación | La CI |
| Extremo a extremo | El guion de la demo, con Playwright. Pocas | El sistema entero levantado |

Los dos matices:

1. **Unitarias, solo en el dominio.** Los repositorios, las rutas y los casos de uso son finos a propósito, y los cubre la prueba de integración. Una unitaria con dobles sobre una capa fina acaba probando el doble, y un agente que escribe el código y esa prueba a la vez la hace pasar sin esfuerzo. La de integración, contra la base de datos de verdad, es más difícil de falsear.
2. **Las de extremo a extremo prueban el sistema, no el front.** Viven fuera de las dos aplicaciones.

- **El orden, con un agente:** primero la prueba de integración que sale del criterio del ticket, en rojo. Después las unitarias del dominio mientras escribe las reglas. Termina cuando la de fuera pasa.
- **Qué parte son especificaciones ejecutables:** la matriz de permisos, las migraciones con datos, lo que enseña la página pública y las tres consultas de eventos. Las escribe Fable y las revisa David. El resto de pruebas las escriben los agentes.
- **Los tests de mutación,** en la CI y solo sobre el módulo de permisos, miden si esas pruebas detectan un cambio en la regla.
- **Se decide en el bloque 7:** cómo comparten PostgreSQL varias sesiones de agente a la vez en una máquina de 8 GB. La apuesta es una sola instancia con una base de datos por sesión.

Dónde corren las pruebas de extremo a extremo. Lo decidió David:

| Momento | Dónde corren |
|---|---|
| Antes de que haya despliegue | En la PR, contra el sistema levantado dentro de la CI |
| Desde que hay algo en producción | En el despliegue continuo: se fusiona, se despliega y corren contra lo desplegado |

- **Lo que sigue corriendo en cada PR:** formato, lint, tipos, unitarias, integración de los dos lados, contrato, ensayo de migraciones y las pruebas de Storybook.
- **Lo que se gana:** menos minutos de CI, y se prueba lo que de verdad está desplegado, con el despertar de la API incluido.
- **Lo que cuesta:** un recorrido roto se ve después de desplegar, no antes de fusionar. Es aceptable mientras David sea el único que usa el producto.
- **Decisión abierta:** volver a correrlas antes de fusionar. **Fecha tope:** antes de que use el producto alguien que no sea David. Está en el #137.

Lo que hace falta para que funcione, a concretar en el bloque 7:

1. **El despliegue lo lanza la CI,** no cada proveedor por su cuenta al ver un push. Así el paso de pruebas sabe qué versión está viva y puede esperarla. Sin comprobar: que los planes gratuitos de Vercel y Render lo permitan.
2. **Las pruebas no ensucian los datos de producción.** Crean lo suyo con una identidad de prueba y lo borran.
3. **Está escrito qué pasa si fallan:** `main` queda en rojo, no se fusiona nada más y se vuelve a la versión anterior.

#### El orden de la CI y dónde corren los mutantes

David propuso el orden. Mientras solo haya CI: cada parte, servidor o web, corre sus unitarias y sus pruebas de integración, después sus mutantes, y al final las de extremo a extremo. Cuando haya despliegue continuo: cada parte corre sus unitarias y sus pruebas de integración, y el despliegue corre después todos los mutantes y las de extremo a extremo. Preguntó cómo se veía.

La respuesta de Fable: el orden es correcto, con un cambio. Los mutantes no van en el despliegue. David: «sí, me gusta y lo compro».

- **Lo que se queda igual:** lo barato primero y lo caro al final, los mutantes solo sobre pruebas en verde, y cada parte corre lo suyo. Un cambio en el contrato OpenAPI hace correr las dos.
- **Por qué los mutantes no van en el despliegue.** Las pruebas de extremo a extremo comprueban lo desplegado. Los mutantes comprueban las pruebas de un commit, y no necesitan que nada esté desplegado. Un mutante que sobrevive no significa que producción esté rota, así que no debe frenar ni deshacer un despliegue.
- **Por qué no después de fusionar, en los permisos.** Con agentes que escriben el código y sus pruebas, los mutantes son lo que detecta una prueba que no comprueba nada. En el módulo de permisos eso hay que saberlo antes de fusionar.
- **Por qué no todos en cada fusión.** Comprobado en un repositorio anterior de David: una pasada completa sobre el front, de 856 mutantes, tardó entre 41 y 47 minutos y gastó unos 48 minutos de CI. Con 2.000 minutos al mes, eso son unas 40 pasadas.

Los mutantes, repartidos por el trabajo que hacen:

| Mutantes | Cuándo corren | Qué pasa si sobrevive alguno nuevo |
|---|---|---|
| Los del módulo de permisos | En la PR, solo si toca ese módulo o sus pruebas | La PR no se fusiona |
| Los del resto del dominio del servidor | De noche, sobre `main`, fuera del despliegue | Se abre un ticket. No se deshace nada |
| Los de `model/` en la web | Entran, por la pregunta 213, con el #315, que mide primero cuánto tardan. Si en la CI tardan menos de un minuto, en cada PR que toca un `model/` de la web o sus pruebas; si no, de noche | En la PR, no se fusiona. De noche, se abre un ticket |

Cómo queda el orden:

| Momento | Qué corre, en orden |
|---|---|
| Mientras solo hay CI, hasta el sábado 12 | Por cada parte: formato, lint y tipos; unitarias; integración; mutantes de permisos si toca. Al final, las de extremo a extremo |
| Con despliegue continuo, en la PR | Lo mismo, sin las de extremo a extremo |
| Con despliegue continuo, al fusionar | Despliegue, y después las de extremo a extremo |
| De noche | Los mutantes del resto |

La primera fila dura poco: hasta el sábado 12 casi no habrá ni recorridos que probar de extremo a extremo ni módulo de permisos.

Medido en el #56, el 14 de diciembre: los 70 mutantes de los permisos tardan unos 50 segundos en local y 52 en la CI, y los 126 de todo el dominio, unos 90 en local. Corren contra las pruebas del dominio, las de ruta y las especificaciones, de uno en uno porque comparten la base de datos. De noche corren todos los del dominio, permisos incluidos, que cuestan segundos. Cómo funciona, en `docs/agents/guards/mutants.md`, «Los mutantes».

#### ¿Lo permiten los frameworks?

- **FastAPI, sí, y sin pelearse con él.** No impone carpetas, ni modelos, ni forma de guardar. Su mecanismo de dependencias es el punto donde se montan los puertos. Pydantic se queda en el borde, validando lo que entra y lo que sale; el dominio usa tipos de la biblioteca estándar.
- **Next.js, también.** Solo impone las carpetas de rutas, que quedan finas. Los recorridos viven fuera de ellas.

#### Por qué FastAPI y no Django

Por qué FastAPI:

1. **Publica el contrato solo.** Genera el esquema OpenAPI a partir de los tipos del código, y de ahí salen los tipos de TypeScript. Si un agente cambia la API y no la web, falla la compilación.
2. **Es solo la capa HTTP.** No trae ORM ni estructura, así que encaja con el SQL a mano y con la forma hexagonal.
3. **Se parece a lo que David ya conoce.** Tipos como contrato y validación de datos declarada.
4. **Tiene poca magia.** Lo que hace se lee en el código, y eso cuenta cuando hay que defenderlo sin agente.

Sus pegas: la identidad y las sesiones se escriben a mano, ya contadas en la estimación. Y sigue en versión 0.x, así que se fija la versión exacta.

Por qué no Django. Su valor es lo que trae hecho, y casi nada se usaría:

| Lo que trae Django | ¿Se usaría? |
|---|---|
| ORM y migraciones generadas | No. El ADR 0005 decide SQL a mano |
| Plantillas y formularios | No. El ADR 0004 decide que presenta Next.js |
| Usuarios con contraseña | Se decide en el bloque 4. La apuesta de Fable es identidad sin contraseña, que habría que escribir igual |
| Sesiones | Sí. En FastAPI se escriben: una tabla y una cookie |
| Panel de administración | Sí. Es lo que de verdad se pierde: mirar y corregir datos sin escribir SQL |
| API con esquema OpenAPI | No la trae. Habría que añadir Django Ninja o Django REST framework |

- **Hexagonal en Django va a contrapelo.** Su modelo es a la vez la tabla y el sitio de las reglas. Separarlos es trabajar contra el framework.
- **Lo que enseña cada uno.** FastAPI con SQL a mano enseña Python, HTTP y SQL. Django enseña sobre todo Django. Es criterio de Fable.
- **Cuándo ganaría Django:** si el HTML saliera de Python, o si el panel de administración pesara más que todo lo demás.
- **El sustituto del panel:** la consola SQL de Neon. Retirar un «se busca» abusivo sería una consulta a mano.

### El monorepo: sin Nx ni Turborepo

Decidido al cerrar la pregunta 31. David preguntó antes qué son y por qué no se usan.

- **Qué son.** Dos herramientas para monorepos de JavaScript. Conocen qué paquete depende de cuál, lanzan las tareas en orden y en paralelo, y guardan el resultado de cada una para no repetirla si nada de lo que usa ha cambiado. Turborepo es poco más que eso. Nx añade generadores de código, complementos y reglas propias.
- **Qué se usa en su lugar.** Los espacios de trabajo de pnpm para la web y los componentes UI del sistema de diseño, y `uv` para el servidor. En la CI, cada parte corre solo si la PR toca sus ficheros.

Por qué no:

1. **El monorepo es pequeño.** Dos aplicaciones y un paquete, con una sola dependencia entre ellos. pnpm ya lanza las tareas en orden.
2. **La mitad es Python.** Las dos herramientas están hechas para paquetes de JavaScript, y al servidor habría que envolverlo para que lo entendieran. Sin comprobar en su documentación actual.
3. **Lo que dan es caché, y aquí todavía no hay nada lento que guardar.** Correr solo lo que cambia ya lo hace la CI por rutas.
4. **Una caché mal declarada da un verde falso.** Si a una tarea le falta declarar un fichero del que depende, la herramienta devuelve el resultado guardado aunque ese fichero haya cambiado. Con agentes es un fallo difícil de ver.
5. **Es una pieza más** que configurar, que enseñar a los agentes y que David tendría que explicar.

- **Cuándo se revisa:** si la CI de una PR tarda tanto que frena a los agentes, o si aparece un cuarto paquete de JavaScript.
- **Lo que costaría añadirlo después:** poco. Turborepo se monta encima de los mismos espacios de trabajo de pnpm, sin cambiar las carpetas.

### Los datos en el navegador

Decidido en la pregunta 32. David preguntó por qué TanStack Query, si hace falta y si Next.js no trae una solución propia, y aceptó la respuesta: «ok, lo compro».

| Dónde | Con qué se piden los datos |
|---|---|
| Páginas públicas: el «se busca» y el tablón | Con lo propio de Next.js: componentes de servidor y su caché |
| Pantallas con sesión | Con TanStack Query, desde el navegador |

- **Next.js no trae nada propio para pedir datos desde el navegador.** Comprobado en su guía, actualizada el 1 de septiembre de 2026: para los componentes de cliente remite a «una librería de la comunidad como SWR o React Query». React Query es el nombre anterior de TanStack Query.
- **Por qué hace falta una.** Las pantallas con sesión leen de la API desde el navegador (ADR 0004) y tienen que poder leerse sin cobertura.

Lo que hace TanStack Query aquí:

1. **Enseña lo guardado mientras llega lo nuevo.** Es una de las tres formas de tapar el minuto que tarda en despertar la API.
2. **Guarda la caché en el dispositivo,** con un complemento oficial. Es el criterio 7. Esa caché lleva una versión, para descartarla tras un despliegue que cambie los datos.
3. **Sabe si hay red.** Sin ella deja las peticiones en espera, y las reintenta al volver.
4. **Tras un cambio, vuelve a pedir lo afectado.**

Las alternativas:

- **SWR.** Es de los autores de Next.js y pesa menos de la mitad. Pero guardar la caché en el dispositivo habría que escribirlo a mano, y leer sin cobertura es la pieza con más riesgo. Sin comprobar hoy en su documentación.
- **Todo con componentes de servidor.** Pintaría datos privados en el servidor de Next.js, contra el ADR 0004, y leer sin cobertura dependería de guardar la salida del servidor de cada dirección visitada.
- **A mano, con `fetch` y una caché propia.** Es reescribir la librería.

Lo que cuesta:

- **Peso.** Solo lo cargan las pantallas con sesión. Las páginas públicas no lo llevan.
- **Dos mecanismos de datos,** uno para lo público y otro para lo que tiene sesión. Los dos quedan dentro del papel de datos de cada recorrido.

### El idioma del código

Decidido en la pregunta 33. David: «código siempre en inglés». El razonamiento está en `docs/adr/0008-codigo-en-ingles-glosario-en-espanol.md`.

- **En inglés:** nombres de variables, funciones, tablas, rutas de la API, tests y commits.
- **En español:** los textos de la interfaz, las direcciones públicas, los correos, la documentación y los tickets.
- **La traducción es una sola.** Está en la sección «En el código» de `GLOSSARY.md`, como propuesta que David revisa.
- **Decisión abierta:** la tabla de nombres. **Fecha tope:** antes de la primera migración con tablas del dominio.
- **Para el bloque 7:** la comprobación automática de sinónimos prohibidos.

### Dos idiomas: lo que costaría

Decidido en la pregunta 34: el inglés no entra en el MVP. David preguntó cuánto costaría tener el producto en castellano y en inglés. Las cifras son estimación de Fable, con la misma medida del bloque 2.

Hay dos escalones, y el primero es barato:

| Escalón | Qué incluye | Tickets de agente | Horas de David |
|---|---|---|---|
| Preparado para traducir, solo en castellano | Ningún texto escrito dentro de un componente: todos en un fichero por idioma. Fechas y plurales con las funciones del navegador. La API devuelve códigos de error, no frases | 1, en el entorno. Los tickets de interfaz crecen un poco | Ninguna más |
| Castellano e inglés | Lo anterior, más lo de la lista de abajo | Unos 5 más | Entre 4 y 5 |

Lo que añade el segundo escalón:

1. **Las direcciones.** El inglés va bajo `/en/` y el castellano se queda sin prefijo. Con un selector de idioma, que recuerda la elección.
2. **Las páginas públicas en los dos idiomas,** con su título, su vista previa al compartir y el aviso a los buscadores de que son la misma página.
3. **Los correos y el mensaje para enviar a mano,** en el idioma de quien los recibe.
4. **La traducción de todos los textos.** La redacta un agente y la revisa David. Incluye las palabras de los estados, que son parte del diseño.
5. **Las pruebas:** un recorrido en inglés y la comprobación de que los textos largos no rompen ninguna pantalla.

- **Lo que el inglés no traduce:** lo que escribe la gente. Un «se busca» escrito en castellano se lee en castellano.
- **La librería sería next-intl,** que declara que admite Next.js 16.
- **Cómo cabe.** En horas, cabe. En calendario, el camino crítico no tiene holgura, pero casi todo el segundo escalón se puede hacer en paralelo y al final, porque son ficheros aparte.

Lo decidido:

- **El inglés no entra en el MVP.** David: puede ser «la siguiente iteración inmediata».
- **Su motivo.** Afirmado por David: tener el producto en dos idiomas «nos facilitaría encontrar usuarios de prueba». Nada del plan para el 31 depende de ello.
- **El primer escalón entra desde el primer ticket de interfaz.** Es lectura de Fable: David no lo objetó, y es lo que hace barata esa iteración. Además vale por sí mismo, porque todos los textos quedan en un sitio y la voz se revisa de una vez.
- **La regla de las direcciones se fija ya:** castellano sin prefijo, inglés bajo `/en/`. Así añadir el inglés después no cambia ninguna dirección que ya esté compartida.

### Hipótesis de trabajo para estimar

Lo que no pone «Decidido» sigue sin decidir. «Provisional» es lo que Fable fija sin preguntar, porque tiene un valor por defecto razonable: David lo ve aquí, puede objetarlo, y se puede cambiar hasta que empiece el primer ticket que lo use. David hizo notar en la pregunta 25 que nadie había propuesto todavía un framework, ni de front ni de Python. La estimación del bloque 2 necesita suponer algo, y es esto. Lo fijado por David es React con TypeScript, Python, PostgreSQL y monorepo; lo demás es apuesta de Fable.

| Pieza | Hipótesis | Dónde se decide |
|---|---|---|
| Aplicación | Sustituida por la decisión de arriba: Next.js 16 con React 19 y TypeScript 6 | Decidido |
| Rutas y datos en el front | Las rutas son las de Next.js. TanStack Query para las pantallas con sesión, con la caché guardada en el dispositivo para consultar sin cobertura | Decidido |
| Estilos | CSS Modules con los tokens como propiedades personalizadas. Los tokens y las fuentes son las únicas hojas globales. Sin librería de estilos en tiempo de ejecución | Decidido en la pregunta 195 |
| Componentes UI del sistema de diseño | Un paquete propio en el monorepo, con Storybook y sus tests de interacción y de accesibilidad | Bloque 6 |
| API | FastAPI sobre Python 3.14, con Pydantic para los datos de entrada y de salida. La 3.14 y no la 3.15, que es la última: una versión por detrás, para que las dependencias ya la admitan. Sin comprobar una por una | FastAPI, decidido. Python 3.14, decidido en el #6. Pydantic, provisional |
| Acceso a datos | psycopg con SQL escrito a mano, sin ORM. Migraciones escritas a mano con Alembic | Decidido |
| Páginas públicas | Sustituida por la decisión de arriba: las renderiza Next.js en servidor | Decidido |
| Contrato entre los dos lados | Los tipos de TypeScript se generan del esquema OpenAPI que publica FastAPI | Provisional |
| Tests | Vitest, Testing Library, MSW y Playwright en el front; pytest en el backend. De fuera adentro en los dos lados | La estrategia, decidida. Cómo se obliga a los agentes, en el bloque 7 |
| Formato, lint y tipos | Prettier, ESLint y `tsc` en el front, con TypeScript 6. Ruff y mypy en el backend | Decidido en el #6 |
| Monorepo | Dos aplicaciones y un paquete, con pnpm para el front y `uv` para Python. Sin Nx ni Turborepo | Decidido |
| Versiones de las herramientas | Node 24, pnpm 11, Python 3.14 y `uv` 0.13, fijadas en el repositorio. Cuáles y dónde está en `AGENTS.md` | Decidido en el #6 |
| Base de datos | PostgreSQL 18, gestionado en producción y en Docker en local y en la CI. La 18 y no la 19, que salió el 19 de noviembre | Provisional |
| Despliegue | Dos: la web en Vercel y la API en Render, con la base de datos en Neon. Todo en planes gratuitos | Decidido |

## Identidad y avisos

En curso: es el bloque 4.

### Lo que ya estaba decidido

- **La identidad se comprueba al comprometerse, no al entrar.** Es el ADR 0001.
- **El canal tiene que servir también para los avisos.** Lo pide `03-solucion.md`.
- **Los nombres y los teléfonos nunca son públicos.**

### El hueco: cómo se entera quien responde de que lo han elegido

`03-solucion.md` dice dos cosas que no encajan solas:

- Quien alquila responde sin identificarse y, en el paso siguiente, «lo eligen y recibe el trato».
- Quien no se identifica no recibe avisos, «porque no hay por dónde».

Para que las dos sean verdad, la respuesta tiene que dejar un camino de vuelta sin llegar a ser una identificación.

### El canal: el correo

Decidido en la pregunta 35. David: «sí, por correo». Y dejó abierto adónde puede llegar: un dominio propio, el SMS, WhatsApp o una aplicación nativa que avise con notificaciones. «Sky is the limit».

- **Lo que queda preparado para eso.** El aviso sale por un puerto del servidor, que se llama por lo que hace y no por el canal. Otro canal es otro adaptador, sin tocar las reglas.
- **Decisión abierta:** qué otros canales se añaden. No tiene fecha: depende de lo que enseñe el uso.

| Quién | Cómo se identifica | Cuándo |
|---|---|---|
| Quien organiza | Escribe su correo y recibe un enlace y un código de 6 cifras. Vale cualquiera de los dos | Al crear la hoja |
| Quien responde a un «se busca» | No se identifica. Deja un correo en la respuesta, «para avisarte si te eligen». No se comprueba y no lo ve nadie | Al responder |
| Quien alquila, cuando lo eligen | Le llega el trato a ese correo. Abrir el enlace comprueba que el correo es suyo | Al cerrar el trato. Identificarse y cerrar son el mismo paso |

- **Sin contraseñas.** La sesión es una fila en PostgreSQL y una cookie que el navegador no deja leer a ningún script.
- **Cumple el criterio 3.3.8 de WCAG 2.2:** no hay nada que memorizar ni que copiar a mano. El enlace basta, y el código se puede pegar.
- **El teléfono sigue existiendo como dato del trato,** para el día del concierto. Se comprueba la forma, la de un número español (9 cifras, con o sin prefijo), y no a quién pertenece. Solo lo ven las dos partes. El de quien organiza es el de «A quién llamar» de la hoja, y quien alquila escribe su nombre y su teléfono al aceptar el trato: pregunta 180.

Por qué el correo y no el teléfono:

| | Correo | Teléfono |
|---|---|---|
| Coste por comprobación | Ninguno dentro del plan gratuito de 3.000 correos al mes | Unos 0,14 dólares por SMS a España. Es una cuenta de esta sesión, no una cifra del proveedor |
| Los avisos | Gratis, por el mismo canal | Se paga cada mensaje |
| Lo que exige | Un dominio propio para enviar a terceros | Una cuenta de pago |
| La pega | Se lee más tarde que un mensaje | El coste, y que el teléfono es un dato más delicado |

### Dónde vive el trato

Lo preguntó David: si el trato vive también en un correo. No: vive en el producto, y el correo solo avisa.

- **El trato es un registro en la base de datos, con su propia página.** Solo la ven las dos partes, identificadas.
- **El correo es el aviso y la puerta.** Lleva el enlace a esa página.
- **Por qué no puede vivir en el correo.** El trato cambia: los horarios se fijan al reconfirmar, pasa de un estado a otro y al final lleva el resultado. Y el día del concierto hay que poder leerlo sin cobertura, que es el criterio 7. Un correo es una copia parada.
- **Lo que sí lleva el correo.** Al cerrar el trato, cada parte recibe un resumen de lo acordado: la pieza, la entrega y la recogida, el precio y que lo paga quien organiza. Es un justificante que queda fuera del producto. Es propuesta de Fable.
- **Las dos partes son quien organiza y quien alquila.** Quien organiza paga, responde si algo se rompe y se lleva el resultado, en nombre del cartel. El trato no dice qué bandas usan la pieza ni cuánto pone cada una: eso lo arreglan ellas con quien organiza, fuera del trato (pregunta 276).
- **El trato guarda quién aceptó qué y cuándo.** Lo pide el ADR 0001: a quien cierra un trato hay que decirle que queda registrado.

### Desde dónde se envía el correo

Decidido «de momento» en la pregunta 269, el 25 de diciembre: por SMTP con Resend, desde un dominio propio. Cambia la pregunta 36, que enviaba desde una cuenta de Gmail nueva.

- **El dominio es `noroadie.com`,** comprado en Cloudflare el 26 de diciembre por 11,17 dólares al año, con renovación automática (pregunta 277). Su DNS se queda en Cloudflare: cambiarlo obliga a trasladar el dominio.
- **El correo ya sale desde producción,** desde `avisos@noroadie.com`. El 26 de diciembre David verificó el dominio en Resend, puso las variables en Render y recibió un código que le sirvió para identificarse. Lo que falta por probar está en el #445.
- **La web usa también ese dominio:** está en `https://noroadie.com` desde el 27 de diciembre (pregunta 278). `www.noroadie.com` redirige ahí, y la dirección de Vercel sigue abriendo la web.
- **Fecha tope:** antes de que use el producto alguien que no sea David, o cuando el nombre deje de ser provisional. Está en el #137.

Lo que sigue es lo que se comparó en la pregunta 36.

El problema: sin un dominio propio, el servicio de correo previsto solo entrega a la dirección de su cuenta. Un trato necesita dos identidades distintas, así que eso no basta ni para la demo.

| Opción | Coste | Lo bueno | La pega |
|---|---|---|---|
| Enviar por SMTP desde una cuenta de Gmail creada solo para esto | Nada | Entrega a cualquier dirección desde el primer día. 500 correos al día | El remitente es una dirección de Gmail. Google no recomienda las contraseñas de aplicación. Puede acabar en la carpeta de correo no deseado |
| Comprar un dominio y enviar con Resend | Entre 6 y 12 dólares al año, según la terminación | El remitente es del producto. Es lo habitual | Cuesta dinero, y el nombre del producto es provisional |

- **Las dos opciones usan el mismo código.** El adaptador de correo habla SMTP, que es el estándar, y el proveedor se elige en la configuración. Resend también ofrece SMTP.
- **La cuenta de Gmail sería nueva y solo para esto.** Su contraseña de aplicación da acceso al buzón entero, así que no debe ser la cuenta personal de nadie. La crea David.
- **En los tests no se envía nada:** el adaptador de prueba guarda los mensajes. En local, el enlace sale por el registro.

#### Qué SMTP sale del plan gratuito de Render

Comprobado el 13 de diciembre, al revisar la PR del despliegue (#125), en la documentación de Render: su plan gratuito bloquea la salida a los puertos 25, 465 y 587. Esta decisión y la de coste cero (pregunta 30) no caben juntas. De ahí se dedujo que ningún SMTP sale del plan gratuito.

**Corregido el 25 de diciembre (pregunta 269):** Resend acepta también el puerto 2587, que Render no nombra entre los bloqueados. Usa STARTTLS, como ya hace el adaptador, y el puerto se elige con `SMTP_PORT`: no pide código. **Comprobado el 26 de diciembre:** sale desde el plan gratuito de Render.

- **Cerrada la decisión que dependía de ese puerto:** ni se paga Render por el correo ni hace falta un adaptador para la API de Resend. Las opciones que se compararon están en el D39, #145.
- **Lo que no espera a esta decisión:** la pantalla de identificarse se construye y se prueba sin enviar nada.

### Qué avisos entran

Decidido en la pregunta 37. David: «sí, lo compro». En el bloque 2 los avisos automáticos caían enteros. Con el correo ya decidido, una parte vuelve casi gratis.

Los que salen de un hecho entran. Los dispara algo que alguien acaba de hacer, y usan la misma función de envío que el código de entrada:

| Aviso | A quién | Qué lo dispara |
|---|---|---|
| Respuesta nueva | A quien organiza | Alguien responde a su «se busca» |
| Te han elegido | A quien respondió | Quien organiza elige su respuesta. Es también el correo con el que se identifica |
| Trato cerrado | A las dos partes | Las dos se han identificado. Lleva el resumen de lo acordado |
| Toca reconfirmar | A quien alquila | Quien organiza fija los horarios definitivos |
| Cambio de horario | A quien alquila | Quien organiza cambia un horario después de la reconfirmación. El trato vuelve a «Sin reconfirmar» y el correo pide reconfirmar la nueva hora (pregunta 186). También el día del concierto: no hay excepción (pregunta 197) |
| Trato cancelado | A la otra parte | Una de las dos cancela el trato. Entró con la pregunta 38 |

- **La fecha límite vencida entra, y es el único aviso que sale de una fecha.** Cuando vence la fecha límite de un «se busca» sin trato, quien organiza recibe un solo correo, «Sin trato, entra el plan B», una vez por «se busca». Vale igual si nadie respondió que si hubo respuestas y no se cerró trato. Dice el hecho, qué plan B entra y un enlace a la hoja. Lo envía una pasada al día, no la apertura de la hoja: llega aunque nadie abra nada. Su único canal es el correo: ni push, ni pantalla nueva, ni recordatorios, ni preferencias, ni reintentos propios. Su texto es el correo 11 de `contract-photo/deal-emails/deal-emails.md`. Decidido por David el 21 de diciembre de 2026, en el #311, al revisar la PR #310 del #65. El correo lo envía una ruta de la API (#312), y la pasada diaria que la llama es un flujo programado de GitHub Actions (#313), cada mañana a las 07:00 UTC. Un «se busca» vencido con su trato cerrado no recibe correo: la pasada lo marca igual, para no volver a leerlo cada día, y si después el trato se cancela, tampoco, porque la cancelación ya envía el suyo (pregunta 240). La dirección de la API es una variable del entorno `production` de GitHub, `API_URL`, y la clave de la ruta, un secreto, `DEADLINE_NOTICE_SECRET` (pregunta 241).

Los que salen de una fecha siguen fuera. Nadie los dispara: hace falta un programador de tareas, y la API gratuita se duerme.

| Aviso | El sustituto |
|---|---|
| El día del concierto | La hoja y el trato se leen en el móvil, también sin cobertura |
| El día después, para marcar el resultado | La lista de conciertos enseña lo que queda por marcar |
| Nadie ha reconfirmado. La fecha límite vencida sin trato ya tiene su correo, arriba | El estado se calcula al abrir, con la fecha del momento, y la pantalla dice que entra el plan B. Y hay un mensaje con enlace para enviarlo a mano |

- **Lo que cuesta.** No es un ticket aparte: cada aviso va dentro del ticket del paso que lo dispara, que crece un poco. Los textos los revisa David con el resto de la voz. Estimación de Fable.
- **Decisión abierta:** los avisos por fecha. **Fecha tope:** antes de que haya un trato con alguien que no sea David, porque sin recordatorio la reconfirmación depende de que alguien se acuerde. El camino está visto: una llamada programada una vez al día, uno o dos tickets. Está en el #137. Con el #311 ya entró el correo de la fecha límite vencida, con su ruta de la API (#312) y el flujo diario que la llama (#313): lo que queda abierto es el recordatorio de la reconfirmación.

### Cuando una parte no puede cumplir

Decidido en la pregunta 38. David preguntó qué pasa si quien alquila tiene un problema de última hora y no puede cumplir, y si se está teniendo en cuenta. No objetó el mecanismo y pasó a la palabra, que es «cancelado».

Lo que ya cubre `03-solucion.md`:

- **El producto no promete que nadie falle.** Hay un trato escrito, una reconfirmación y un plan B con nombre.
- **Si quien alquila no reconfirma, entra el plan B** con margen.
- **Después del concierto,** cada parte marca si la otra cumplió o falló.
- **Un cambio el mismo día y sin cobertura** se resuelve por teléfono, y la hoja se actualiza al recuperar la señal.

El hueco: nadie puede decir en el producto que un trato ya cerrado no se va a cumplir. Hoy la única señal es el silencio en la reconfirmación. Si quien alquila llama para avisar, la hoja sigue dando la pieza por cubierta, y la lista de carga de la banda del plan B sigue diciendo que no la cargue. Ese es el daño real: una lista de carga equivocada el día del concierto.

Lo que se propone:

| Quién lo dice | Qué pasa |
|---|---|
| Quien alquila: «no puedo» | El trato queda cancelado y entra el plan B en ese momento. Quien organiza recibe un correo |
| Quien organiza: le han avisado por otra vía, o el cartel ya no necesita la pieza | Lo mismo. Quien alquila recibe un correo |

- **La hoja y las listas de carga cambian en el acto.** A las bandas del cartel, que no están identificadas, las avisa quien organiza con el mensaje para enviar a mano.
- **Queda escrito quién lo dijo y cuándo.** No es lo mismo avisar con tres días que no aparecer, y ese dato hará falta cuando la reputación se enseñe.
- **Si queda margen, se puede volver a buscar.** La pieza vuelve a estar sin cubrir y admite otro «se busca».
- **Lo que el producto sigue sin hacer:** obligar a nadie ni compensar. No mueve dinero, y sirve de constancia.
- **Lo que cuesta:** un ticket pequeño de agente. Reutiliza el camino que ya hace entrar el plan B cuando nadie reconfirma. Estimación de Fable.
- **La palabra es «cancelado».** No hay una palabra de músicos. David propuso «roto», y Fable, «caído». Ninguna valía: «romper» ya es dañar una pieza, y «caído» le suena a David a un fallo del servidor o a una banda que se cae del cartel. De las tres que ofreció después, «suspendido», «cancelado» y «abortado», Fable eligió «cancelado»: es definitivo, no culpa a nadie y lo entiende cualquiera. Está en el glosario.
- **También queda cancelado el trato que nadie reconfirma.** La causa se guarda aparte: lo canceló quien alquila, lo canceló quien organiza o no se reconfirmó.

### Detalles fijados como provisionales

Los fija Fable sin preguntar. Se concretan en las especificaciones del bloque 5.

- **El código de entrada** dura 10 minutos, vale una sola vez y admite 5 intentos.
- **La sesión** dura 30 días desde el último uso.
- **El envío de códigos tiene un tope** por dirección y por origen, para que nadie use el producto para mandar correos a terceros.
- **El enlace de una hoja no se puede adivinar.** Quien lo tiene entra sin identificarse y dice quién es. Qué puede hacer con él lo fija la matriz de permisos.
- **Los correos de quienes respondieron y no fueron elegidos se borran** cuando el «se busca» se cierra.

### Lo que fijó la matriz de permisos

Decidido por David el 12 de diciembre, regla a regla, en la sesión del #32. Cada regla es una fila de `specs/permissions.csv` con su porqué. Aquí queda lo que cambia un ticket o deja una decisión abierta.

Lo que cambia en tickets que ya existían:

- **El plazo de reconfirmar lo fija quien organiza.** Es el último momento en que el plan B todavía puede entrar: por ejemplo, antes de que la banda de fuera cargue el vehículo. Lo fija junto con los horarios definitivos. Toca el #74.
- **Un trato se cancela hasta el día del concierto, incluido.** Lo cancela cualquiera de las dos partes. Si es después del plazo de reconfirmar, consta como tardía: el trato ya guarda quién y cuándo, y no hace falta un campo nuevo. Prohibírselo a quien alquila no haría que apareciera, y la banda se enteraría más tarde. Toca el #78.
- **Un trato cancelado no lleva resultado.** La cancelación ya guarda, como hecho, quién canceló y con cuánta antelación. Toca el #75.
- **Un trato que sigue «Sin reconfirmar» el día siguiente lleva resultado,** como uno reconfirmado: lo marcan las dos partes, con la misma pregunta y la misma frase. La etiqueta sigue en «Sin reconfirmar», pero en calma (pregunta 205). Toca el #75.
- **Quien organiza puede retirar su elección y elegir otra respuesta** hasta que el trato se cierre. El enlace que recibió el primero deja de valer. Pasada la fecha límite ya no elige. Toca el #72.
- **Un «se busca» publicado se cambia según tenga respuestas.** Sin ellas, todo. Con ellas, solo la fecha límite y el plan B. Y quien organiza puede cerrarlo sin elegir a nadie mientras no haya trato cerrado. Toca el #65.
- **Quien organiza puede corregir un horario también el día del concierto.** Quien alquila recibe el correo, que pide reconfirmar como cualquier otro cambio (pregunta 197). Toca el #74.
- **Quien alquila reconfirma también el día del concierto,** si tiene una reconfirmación pendiente. Un trato así sigue «Sin reconfirmar» ese día, y no se cancela por silencio si ya había reconfirmado antes del cambio (pregunta 210). Toca el #74.
- **Quien dijo «No puedo llevarla» queda fuera.** Quien organiza no vuelve a elegir esa respuesta, y al cerrarse el trato con otra persona no le llega ningún correo (pregunta 211). Toca el #72.
- **Quien ya no puede leer el trato ve, al volver a abrir el enlace del correo, lo que dibuja la foto.** Vale para los tres casos: se retiró la elección, venció el plazo o dijo que no puede. Ve el texto de su caso con el día, la sala y la pieza, que ya son públicos en la página del «se busca», y el nombre de quien organiza solo si dijo que no puede, porque ya lo conoce por el correo. No ve el trato: ni el precio, ni el teléfono, ni las condiciones. La matriz no cambia: `read_deal` sigue negado. La alternativa, un «este enlace ya no vale» igual para los tres, obligaba a redibujar tres estados de `contract-photo/deal-accept/deal-accept.md`. Decidido por David el 22 de diciembre (pregunta 233). Toca el #72.
- **El enlace del correo «Te han elegido» abre sesión solo mientras el trato está pendiente de aceptar y no ha pasado la fecha límite del «se busca».** Después, quien alquila entra con su código, como cualquiera. Sin ese límite, con el trato cerrado, el enlace abría sesión para siempre a quien tuviera el correo, también reenviado. Decidido por David el 22 de diciembre, tras la revisión externa de la PR #353 (pregunta 235). Toca el #72.
- **No se elige una respuesta si la hoja no tiene «A quién llamar».** El trato usa ese nombre y ese teléfono, y la hoja no los exige: la API rechaza la elección. El texto que se lo dice a quien organiza no está escrito: lo escribe el #360, y hasta entonces queda en la lista del #137. No frena el #72: la hoja de Alicante y la de la demo llevan contacto. Decidido por David el 22 de diciembre, tras la misma revisión (pregunta 236).
- **Al cerrarse, el trato queda «Cerrado», y la hoja da la pieza por cubierta.** El #72 decía «La pieza pasa al estado «sin reconfirmar»», de antes de la pregunta 166: «Sin reconfirmar» empieza con los horarios, en el #74. Que la pieza salga «Cubierta» en la hoja y deje la lista de carga, el minuto 1:25 del guion de la demo, no lo construía ningún ticket: lo construye el #362, H6, que entra en el camino de Alicante. Apuntado el 22 de diciembre (pregunta 237).
- **El trato se cierra primero y los correos del cierre salen después.** Si uno falla, el cierre no se deshace: lo firmado es el hecho, y el trato vive en su página. Antes, un fallo en el tercer correo dejaba el trato abierto con dos «Trato cerrado» ya enviados, y el reintento los duplicaba. No hay reintentos: que un aviso del cierre pueda no llegar está en la lista del #137. Decidido por David el 22 de diciembre, tras la segunda revisión externa de la PR #353 (pregunta 244). Toca el #72.
- **Tras retirar la elección, quien organiza vuelve a la respuesta,** que vuelve a poder elegirse y dice que se ha retirado y avisado (pregunta 216). Toca el #72.
- **En el «se busca», la respuesta elegida lleva la etiqueta «Elegida».** Para elegir otra se abre y se elige, sin confirmar: el texto avisa de que la primera se retira (pregunta 217). Toca el #72.
- **El nombre de quien alquila es obligatorio al aceptar,** como el teléfono (pregunta 218). Toca el #72.
- **Ningún texto fijo pone artículo ni «otra» delante del nombre de una pieza:** es texto libre y no se sabe su género. Se usa «tu», «su» o «tu «se busca» de…» (pregunta 219). Toca el #72 y el #73.
- **Un «se busca» cerrado o vencido deja de ser público.** Su página ya no se ve, y solo lo sigue viendo quien organiza. Toca el #67 y el #71.
- **Quien tiene el enlace de la hoja** describe el equipo, dice quién pone cada pieza y dice «nos vale» o «traemos lo nuestro», de cualquier banda. Ve las respuestas, pero no elige. No cambia los datos del concierto.
- **Mientras el «se busca» de una pieza admite respuestas, solo quien organiza dice quién la pone.** Cubrirla cierra el «se busca», y cerrarlo es suyo: con una respuesta elegida y el trato sin cerrar también puede, y la elección queda retirada. Vencido o cerrado, quien tiene el enlace vuelve a poder. Preguntas 157 y 206. Toca el #65.
- **Una pieza no tiene dos «se busca» vivos a la vez.** Mientras uno admite respuestas, quien organiza no publica otro de esa pieza: antes lo cierra. Vencido o cerrado, puede publicar otro. Pregunta 206. Toca el #65.

Decisiones abiertas. Las que hay que resolver antes de que use el producto alguien que no sea David están además en el #137, que es la lista única de todas las del proyecto:

| Decisión | Qué vale hoy | Fecha tope |
|---|---|---|
| Que quien responde pueda cambiar o retirar su respuesta, con un enlace secreto | No puede. Una errata se arregla respondiendo otra vez | Sin fecha: depende de lo que enseñe el uso |
| **Brecha conocida:** el enlace de una hoja no se puede cambiar. Si sale del cartel, porque alguien lo reenvía o lo conserva quien dejó una banda, un desconocido lee la persona de contacto, los nombres declarados y el precio de cada respuesta, y puede editar las piezas, quién pone cada una y los «nos vale» de cualquier banda | No hay forma de cerrarle la puerta: la hoja queda abierta hasta el final. Se acepta mientras el único usuario sea David. El arreglo previsto es una acción «cambiar el enlace», solo de quien organiza: cinco filas en la matriz y un ticket pequeño | Antes de que use el producto un cartel que no sea el de David. Bloquea el lanzamiento a desconocidos |
| Que quien organiza no pueda alquilar al cartel una pieza suya | Puede responder a su propio «se busca» como cualquiera. El servidor identifica correos, no personas, y responder no exige identificarse: una regla aquí se saltaría con otro correo. Lo frena que el cartel ve la respuesta y que se paga en mano, delante de las bandas | Cuando haya usuarios autenticados en la plataforma, carteles que no se conocen o pagos dentro del producto |
| **Brecha conocida:** quien tiene el enlace de la hoja, y también quien organiza, puede cambiar quién pone una pieza que ya trae alguien de fuera, con un trato cerrado. Pregunta 206 | Se le deja, y el trato no cambia ni avisa a nadie: la hoja puede decir que la pone una banda mientras quien alquila sigue viniendo. La matriz no separa un «se busca» cerrado sin elegir, donde las bandas sí deben poder acordarlo, de uno cerrado por un trato. Falta decidir también si cubrir la pieza cancela el trato | Antes de que use el producto un cartel que no sea el de David (#137). Se decide en una sesión de diseño del trato |
| Que quien tiene el enlace solo toque lo de su banda | Toca lo de cualquiera, y queda el nombre que declara | Cuando haya usuarios vinculados a una banda |
| Si una historia del paquete de componentes UI que escribe el valor por defecto de una propiedad de valores cerrados casa con una pantalla que lo omite. Pregunta 169 | No casa: la comprobación de historias de `apps/web/ui-package.ts` la da por no usada. Hoy ningún componente tiene un valor por defecto así | Cuando llegue a `packages/ui` el primer componente con un valor por defecto en una propiedad de valores cerrados |

## Regla de aprendizaje

### El front

Decidido en la pregunta 25. David: «me parece ok».

- **Lo implementan los agentes,** desde la foto del contrato y las historias de Storybook.
- **David dirige y revisa.** Dirige el diseño, aprueba cada foto del contrato, revisa cada PR de interfaz y hace la revisión de accesibilidad con teclado y lector de pantalla.
- **El patrón de los componentes UI es su ciclo,** escrito en `docs/agents/testing/web/ui-component-unit-tests.md`. La primera pantalla, #59, es el ejemplo de referencia. Ya no hay un componente de referencia hecho en primer plano: lo sustituyó la pregunta 52, corregida por la 146. Está en «Los componentes UI del sistema de diseño».
- **Por qué la asimetría con Python.** En el front David juzga en minutos lo que entrega un agente. En Python todavía no, y revisar lo que no sabría escribir ni se lo enseña ni le deja defenderlo.

### El servidor

**Confirmado por David, con un cambio en el primer punto.** La condición llegó el 7 de diciembre por otra sesión de Claude de David, con la pregunta 27 abierta. Sale de dos revisiones hechas ese día, una de arquitectura y otra de entorno de agentes, que Fable leyó. Sustituye a lo que Fable daba por hecho hasta entonces: que David escribiría él mismo cuatro o cinco tickets de Python.

El cambio de David: «“Yo escribo las especificaciones” = “tú escribes las especificaciones y yo las reviso”». Las escribe Fable en primer plano y David las revisa.

1. **Fable escribe las especificaciones ejecutables en primer plano, y David las revisa y las aprueba.** Son cuatro: la matriz de autorización, es decir, quién puede hacer qué; las migraciones con datos y su vuelta atrás; lo que enseña la página pública; y los resultados esperados de las tres consultas de eventos. Los mutantes que sobrevivan en la autorización se cierran igual: Fable propone y David revisa.
2. **Los agentes escriben todo el código,** el del servidor incluido.
3. **Lo hace cumplir el entorno, no la disciplina.**
   - Un hook impide al agente tocar esas especificaciones y lo que usan: sus datos de prueba y la configuración de los tests.
   - La CI rechaza un cambio en ellas si llega mezclado con código. La condición original pedía rechazarlo si el commit llevaba un agente como coautor; con el cambio de David eso ya no distingue nada, porque las escribe un agente. Cómo se separa queda para el bloque 5.
   - La CI pasa tests de mutación sobre el módulo de autorización.
   - Cada migración se ensaya con su vuelta atrás.
4. **Hay dos puertas.**
   - **La de riesgo no se suelta aunque apriete el 31:** la autorización, las columnas que dicen de quién es cada cosa, las migraciones con datos y la página pública.
   - **La de aprendizaje se puede aplazar:** el resto del esquema y las consultas de eventos.
5. **Defensa sin agente, pieza a pieza.** Antes de dar por suya una pieza del servidor, David la explica, cambia una regla en vivo y depura un fallo plantado. Si la supera, la pieza es suya. Si no, lo que el proyecto prueba es que dirige la construcción con una verificación diseñada por él. No bloquea la demo del 31.
6. **Coste:** la revisión de arquitectura estimaba de 8 a 12 horas de David si las escribía él. Revisándolas, Fable estima de 4 a 6.

Qué cambia y qué no con el cambio de David:

- **Se conserva lo que protege el producto.** Quien implementa no escribe ni toca lo que le verifica: las especificaciones salen de una sesión de primer plano y el código, de una de fondo que no puede modificarlas.
- **Se pierde parte de lo que pedían las dos revisiones.** Pedían que las escribiera David para que la intención fuera suya y no de un agente. Ahora la intención se ancla en lo que David decide al dictarlas y en su revisión.
- **La defensa sin agente pesa más.** Es lo único que queda para saber si una pieza del servidor es de David.

Por qué las dos puertas son distintas:

- **La de riesgo vale aunque nadie aprenda nada.** En la base hay nombres y teléfonos de terceros. Un fallo de autorización o de migración no se ve en la demo y se paga después.
- **La de aprendizaje es reversible o de solo lectura.** Aplazarla tiene un precio conocido: esas piezas no son de David hasta que las defienda.

Por qué lo hace cumplir el entorno. Secundario: son fuentes que cita la revisión de entorno de agentes y que esta sesión no ha leído.

- Un banco de pruebas público, ImpossibleBench, mide que los agentes modifican el test cuando choca con la especificación. <https://arxiv.org/abs/2510.20270>
- Una regla que depende de la disciplina cae la primera noche de prisa antes del 31.

Qué cambia en este plan:

- **Los tests de mutación dejan de ser deuda,** pero solo sobre el módulo de autorización.
- **Entran una tabla de eventos y sus tres consultas,** que no estaban en `03-solucion.md`. Van en la puerta de aprendizaje: son lo primero que se aplaza.
- **Aparece una fecha en el camino crítico.** La matriz de autorización tiene que estar escrita antes de que un agente empiece la identidad.
- **El formato de las especificaciones** se decide abajo.

### El formato de las especificaciones

Decidido en la pregunta 39. David: «sí, me parece interesante».

Son datos, no código. Cada especificación es una tabla en un fichero, y un ejecutor, que es un test de pytest, la lee y saca una prueba de cada fila.

| Especificación | Qué es una fila | Cómo se comprueba |
|---|---|---|
| La matriz de permisos | Quién, qué quiere hacer, en qué estado está la cosa, y si se le deja o no. Con una columna que dice por qué | Contra la regla del dominio y contra la ruta HTTP. Falla si queda una combinación de quién y qué sin fila |
| Las migraciones con datos | Los datos de antes, los de después, y los de después de volver atrás | Se aplica la migración sobre los de antes y se compara |
| Lo que enseña la página pública | La lista de campos que pueden salir. Y unos datos de prueba con un nombre, un teléfono y un correo señuelo | Se piden las páginas públicas y se busca el señuelo. Si aparece, falla |
| Las tres consultas de eventos | Unos hechos de prueba y el resultado que debe dar cada consulta | Se cargan, se lanza la consulta y se compara |

- **Cómo se escriben.** En una sesión de primer plano, Fable pregunta regla a regla: «¿puede quien alquila cancelar un trato ya reconfirmado?». David contesta y de cada respuesta sale una fila. Ahí es donde la intención es de David.
- **Cómo las revisa David.** En el PR. La matriz va en CSV, que GitHub enseña como una tabla. Los nombres van en inglés, como todo el código, y la columna del porqué, en castellano.
- **Por qué datos y no código.** Una fila se lee sin saber Python. Cambiar una regla es cambiar una fila, y eso es justo lo que pide la defensa sin agente. Y un agente no puede debilitar una comprobación tocando el test, porque el test no tiene nada que tocar: solo lee la tabla.
- **Lo que cuesta.** El ejecutor es un ticket del entorno. La primera matriz tiene que estar para el sábado 12.

### El compromiso de David al aprobar

Decidido en la pregunta 40, con la forma de comprobarlo que propone Fable. David: «sí, lo compro». La propuesta no es de Fable: David la trajo de otra sesión suya de Claude y preguntó si era lo mismo que Fable proponía. No lo es: la completa.

La propuesta, tal como llegó:

- **Antes de aprobar cada especificación, David hace una de dos cosas a mano, sin agente.** O añade un caso que no estaba, o cambia una regla, mira qué test se pone en rojo y lo deshace.
- **Cuesta unos cinco minutos por especificación,** y es el entrenamiento de la defensa sin agente.
- **Tiene que poder comprobarse:** el «hecho» de cada ticket de especificación exige un commit de David en ese fichero sin un agente como coautor, y la CI lo comprueba.

En qué se diferencia de lo que había:

| | Lo que había | Lo que añade |
|---|---|---|
| Cuándo | Al escribir, cuando Fable pregunta regla a regla, y al final de cada pieza, con la defensa sin agente | Antes de aprobar cada especificación |
| Qué hace David | Decide y revisa leyendo | Toca el fichero con sus manos y corre los tests él mismo |

Por qué Fable la adoptó:

- **Tapa lo más flojo de «tú escribes y yo reviso».** Revisar leyendo no prueba que se entienda. Cambiar una regla y predecir qué se rompe, sí.
- **Con tablas es barato.** Añadir un caso es añadir una fila. Cambiar una regla es cambiar una celda.

Dos correcciones a cómo se comprueba:

1. **La lógica a la que se refiere ya no existe.** La propuesta habla de usar la misma comprobación que rechaza cambios de agentes en las especificaciones. Esa comprobación se cambió cuando David decidió que las escribe Fable: ahora la protección va por carpeta y por rama, no por coautor.
2. **Git no sabe quién teclea.** Comprobado en este repositorio: todos los commits salen con el usuario de David, los haga él o un agente. Lo único que los distingue es la línea de coautoría, que hoy el agente añade por costumbre. Comprobar que falta esa línea es comprobar una costumbre.

La forma que propone Fable:

- **La línea de coautoría deja de depender de la costumbre.** Una sesión de agente lleva una variable de entorno que la delata; está comprobado en esta sesión. Un hook de git exige la línea en todo commit que salga de una sesión así. Un commit sin ella es entonces un commit hecho desde el terminal de David.
- **La CI exige, en cada PR de especificación, al menos un commit sin esa línea** que toque la carpeta de especificaciones.
- **Si David elige cambiar una regla y deshacerlo, no queda rastro en la tabla.** En ese caso apunta una línea en un registro dentro de la misma carpeta: qué regla cambió y qué test se puso en rojo. Esa línea es su commit.
- **El límite.** Esto prueba que el commit salió del terminal de David, no que lo pensara él. Es un aviso para David, no un candado contra David. La prueba de verdad sigue siendo la defensa sin agente.
- **Lo que cuesta.** Unos cinco minutos por PR de especificación. Fable calcula entre 10 y 12 de esas PR hasta el 31, es decir, entre una y dos horas. El hook y la comprobación van dentro de un ticket del entorno.

### Las tres consultas de eventos

Decidido en la pregunta 41. David: «sí, lo compro».

La tabla de eventos apunta cada hecho con su fecha: se publica un «se busca», llega una respuesta, se elige una, se cierra un trato, se reconfirma, se cancela y se marca el resultado. No guarda nombres, teléfonos ni correos.

Las tres consultas contestan a las hipótesis de `03-solucion.md` que hoy no tienen ningún dato:

| Consulta | Qué contesta | Hipótesis |
|---|---|---|
| De los «se busca» publicados, cuántos reciben al menos una respuesta y cuánto tarda la primera | Si un «se busca» público llega a alguien que tiene la pieza | H17 y H20 |
| De las respuestas elegidas, cuántas acaban en un trato cerrado | Si quien responde acepta identificarse | H22 |
| De los tratos cerrados, cuántos se cumplen, cuántos se cancelan, quién los cancela y con cuánta antelación | Si un trato escrito, una reconfirmación y un plan B bastan | H21 |

- **Van en la puerta de aprendizaje.** Son lo primero que se aplaza si aprieta el 31.
- **No dependen de que haya usuarios.** El 31 se comprueban con hechos de prueba. Darán datos de verdad cuando haya un concierto real.
- **El registro del propio trato no es esto.** Quién aceptó qué y cuándo, y quién canceló, se guarda en el trato y pertenece al núcleo.
- **En el código se llaman hechos, `fact`,** porque el glosario prohíbe `event` (pregunta 271).
- **Qué cuenta cada una** se decidió en la pregunta 272 y está, fila a fila, en `specs/fact_queries.csv`:
  - Cuentan todos los «se busca» publicados, también los recién publicados.
  - La tardanza de la primera respuesta y la antelación de una cancelación se resumen con la mediana. La antelación va en días hasta el del concierto.
  - Se cuentan respuestas, no elecciones. La que quien organiza retira cuenta como elegida que no acabó en trato.
  - Un «falló» de cualquiera de las dos partes basta para que el trato cuente como fallido.
  - El trato que se cancela solo, porque nadie reconfirmó, va aparte de los que cancela una parte.
  - Ese trato lo apunta la pasada diaria, una sola vez. Si su último día para reconfirmar era el del concierto, cuenta cero días de antelación: nunca es negativa (pregunta 274).
  - Lo que ya existía cuando llegó la tabla no cuenta: ni la respuesta a un «se busca» cuya publicación no está apuntada, ni la cancelación o el resultado de un trato cuyo cierre no está apuntado (pregunta 275).
- **La tabla no tiene columnas de texto libre,** y por eso no se buscan señuelos en ella (pregunta 273).

### La defensa sin agente, en concreto

Ya estaba confirmada con la condición del servidor. Fable fija aquí la forma, como provisional. Las fechas se ponen en el bloque 8.

- **Son cuatro, una por pieza:** los permisos, las migraciones, la página pública y los eventos.
- **Cada una dura en torno a una hora y tiene tres partes.** David explica la pieza. Cambia una regla en vivo, del fichero de datos al código. Y encuentra un fallo que Fable ha plantado en una rama.
- **El resultado se apunta** en el mismo registro de la carpeta de especificaciones.
- **No bloquea la demo.** Cada una es un ticket de David con fecha.
- **Las fechas cambiaron el 27 de diciembre, «de momento» (pregunta 279).** Los permisos, su especificación (#116) y su defensa (#58), el martes 29. La página pública (#117 y #69), las migraciones (#35 y #42) y los eventos (#118 y #83), después del 31.
- **La defensa de los permisos cambió otra vez el 29 de diciembre (pregunta 289).** Su especificación (#116) se conectó ese día. Antes de la defensa (#58), que pasa al jueves 31, va la limpieza de la matriz (#543), el miércoles 30.
- **Decisión abierta:** qué día va cada una de esas tres. **Fecha tope:** el jueves 31, al cerrar la entrega.

### Cómo se protegen

Fijado por Fable como provisional. El detalle es del bloque 7.

- **Las tablas viven en una carpeta propia,** `specs/`, con sus datos de prueba. El ejecutor vive en `apps/api/tests/specs/`, porque solo ahí llega a la base de datos de las pruebas, y se protege igual que las tablas (PR #113).
- **La conexión del ejecutor con el código la escriben David y Fable en primer plano,** en una segunda PR de especificación, cuando el ticket de agente ya ha construido ese código. La primera PR de especificación fija la puerta por la que el ejecutor preguntará, y el agente la construye sin tocar el ejecutor. Decidido el 11 de diciembre: el agente no escribe la prueba que juzga su propio código.
- **Solo las cambia la PR de un ticket titulado «Especificación:»,** que sale de una sesión de primer plano con David. Una PR de esas no toca nada más. Antes decía «una rama de especificación»: el nombre de la rama lo pone el agente y no cuenta (preguntas 83 y 91).
- **Un hook impide a un agente de fondo escribir en esa carpeta** y en lo que la vigila: la configuración de los tests, del lint, de los hooks y de la CI.
- **La CI rechaza cualquier otra PR que toque esa carpeta.** Y la comprobación corre con la copia de la rama principal, para que una PR no pueda aflojar la regla que la revisa.
- **Solo David fusiona.** Una PR de especificación es la que revisa fila a fila.

## Sistema de diseño y flujo de Figma

En curso: es el bloque 6.

### El punto de partida en Figma

Comprobado el 7 de diciembre con la cuenta de David, que conectó Figma a esta sesión. La herramienta `whoami` no gasta lecturas.

| Qué | Lo que hay |
|---|---|
| Plan | Starter, el gratuito |
| Asiento | Full, como administrador de su propio equipo |

Lo que implica, según la documentación de Figma:

- **Leer: 20 llamadas al mes.** Cada vez que Fable mira lo que ha dibujado gasta una, y guardar una captura en el repositorio gasta otra. Con unos doce componentes UI, sus estados y dos temas, 20 no llegan.
- **Escribir: sin comprobar.** La documentación deja el plan gratuito fuera de la lista de los que pueden. Falta probarlo, y probarlo es gratis.
- **Con el plan Professional y un asiento Full,** las lecturas pasan a 200 al día. Son 16 dólares al mes, o algo más si esa cifra es la del pago anual.

### La prueba de escritura

Hecha el 7 de diciembre, con permiso de David, en un archivo de prueba de sus borradores.

| Qué se probó | Resultado con el plan gratuito |
|---|---|
| Crear un archivo en los borradores | Funciona |
| Crear variables de color, un marco con auto layout y un texto enlazado a esas variables | Funciona |
| Pedir una captura desde la propia herramienta de escritura | Funciona. La imagen llega a la sesión y queda en disco, así que se puede guardar en el repositorio |
| Añadir un segundo modo a una colección de variables | No se puede. El error: «Limited to 1 modes only» |
| Fotografiar el segundo tema sin tener modos | Funciona. Se cambian los valores de las variables, se captura y se restauran |

- **La documentación se quedaba corta.** Dejaba el plan gratuito fuera de los que escriben, y escribe, al menos en los borradores propios.
- **Lo que limita de verdad es el modo único.** Dos temas del mismo rango no pueden ser dos modos de una colección.
- **Sin comprobar del todo:** si las capturas pedidas así cuentan para las 20 lecturas al mes, y si las escrituras tienen un tope en este plan.

Una prueba de aguante, a medias. David temía quedarse sin llamadas enseguida, y Fable lanzó 20 llamadas seguidas de captura para ver si el límite saltaba. Lo hizo sin pedirle permiso antes, y el sistema de permisos de la sesión cortó 7 de ellas. Fable paró ahí.

David autorizó después las 6 llamadas que faltaban. El resultado:

| Qué | Cuántas |
|---|---|
| Llamadas con la herramienta de escritura que han funcionado | 20 |
| La llamada número 21 | Rechazada por Figma: «You've reached the Figma MCP tool call limit on the Starter plan» |
| Otras llamadas que han funcionado y no han contado: identificarse, crear el archivo, abrir la sesión y leer las guías | 7 |

- **El plan gratuito da 20 llamadas con la herramienta que lo hace todo:** dibujar, leer el archivo y capturar. La documentación decía que las herramientas de escritura no contaban. En este plan cuentan.
- **Con 20 no se diseña.** Un componente con sus estados gasta más que eso.
- **El cupo de este mes ya está gastado.** Lo gastó la prueba. Habría durado lo mismo en la primera sesión de diseño.
- **Sin comprobar:** cuándo se renueva el cupo, y si en el plan Professional esas llamadas cuentan para sus 200 al día.

### Con qué plan se diseña

En la pregunta 43 David aceptó «de momento» empezar con el plan gratuito de Figma: «parece buena idea para salir del paso». La prueba de aguante lo ha descartado el mismo día: el plan gratuito da 20 llamadas.

- **Decidido en la pregunta 44: no se paga por diseñar.** David: «no vamos a pagar por diseñar: hay que evaluar Penpot, no solo a nivel funcional sino también su migrabilidad a Figma, si cambiásemos de opinión».
- **Lo que sigue:** la evaluación de Penpot, que está más abajo.

### La dirección de los tokens: de Figma al repositorio

Fable había propuesto lo contrario: que el fichero del repositorio mandara y se volcara a Figma. David lo corrigió: los tokens van en la otra dirección. Tiene razón, y además es lo que pide la propia idea de la foto del contrato.

- **Figma es la fuente.** Ahí se decide, conversando o tocando a mano.
- **La foto lleva los tokens.** En cada foto, Fable saca de Figma todas las variables y las escribe en un fichero del repositorio. De ese fichero salen las propiedades de CSS.
- **Ese fichero no se edita a mano.** Solo cambia en una PR de foto, con la misma protección que las especificaciones.
- **Por qué Fable lo había invertido:** para no gastar lecturas y para esquivar el modo único. Las dos cosas se resuelven de otra forma.
  - Las variables se leen con la misma herramienta que escribe, que devuelve lo que se le pida. Comprobado en la prueba.
  - Los dos temas viven en Figma como dos colecciones con los mismos nombres, una por tema, sobre una tercera con los valores primitivos. Los componentes se enlazan a una. Para fotografiar la otra se cambian los valores y se restauran, como en la prueba.
- **Si se pasa al plan de pago,** las dos colecciones se funden en una con dos modos.

### Las alternativas a Figma

David pidió un plan B y un plan C, y preguntó si hay otra aplicación de diseño con llamadas gratuitas, «un Figma para pobres, o para estudiantes».

Comprobado el 7 de diciembre en la página de cada producto:

| Opción | Lo gratuito | La pega |
|---|---|---|
| Figma para estudiantes: el plan Education | Da el plan Professional gratis, un año a estudiantes de enseñanza superior y seis meses a los de un curso o bootcamp aprobado | Hay que estar matriculado. La formación por cuenta propia no cuenta, y los cursos los verifica quien los imparte. No es para uso comercial |
| Penpot, de código abierto | El plan gratuito se anuncia sin límites. Su servidor MCP es «gratuito y abierto», con llamadas ilimitadas, y lee, edita y crea. Los tokens son nativos, con conjuntos y temas, y se exportan en JSON | Sin probar aquí. La página no dice si el MCP escribe tokens ni si devuelve capturas |
| Paper | 100 llamadas de MCP a la semana | Pocas: la prueba de hoy gastó ocho. El plan de pago son 16 dólares al mes con pago anual |
| pen.dev, antes Pencil | Llamadas ilimitadas, con variables, temas y componentes. Los ficheros son locales | Solo 5 días al mes diseñando con un agente. El plan de pago son 16 dólares al mes |

### Los componentes UI del sistema de diseño

Decididos en la pregunta 46. David: «OK». Hasta el 8 de diciembre se llamaban «bases»: de ahí los identificadores B1 a B12. Son el inventario de lo que se diseña, no una lista de tickets: la pregunta 52 quitó el ticket propio de cada uno. Dos reglas ordenan la lista:

- **Un componente UI entra solo si lo pide una pantalla del núcleo.** Ninguno «por si acaso».
- **Un componente UI no sabe nada del dominio.** No conoce tratos ni piezas. Lo que junta componentes UI para enseñar un trato es una vista de su recorrido, y vive allí.

Antes de los componentes UI van los cimientos: los tokens, en dos capas y dos temas. Son los tres papeles de color, y el reservado, de `04-direccion-visual.md`, la tipografía con sus dos voces, los espacios, los tamaños y las formas.

| # | Componente UI | Qué pantalla lo pide | Sus estados |
|---|---|---|---|
| 1 | Texto y estructura de página | Todas. Las dos voces tipográficas, los títulos y el espaciado entre bloques | |
| 2 | Pictogramas | Volver, añadir, compartir, llamar, dirección, sin cobertura. Pocos, propios y siempre con su texto | |
| 3 | Botón y enlace | Todas | Reposo, foco, pulsado, deshabilitado y esperando |
| 4 | Campo de texto | Crear la hoja, responder, identificarse. Incluye el área de texto, el importe y el código de 6 cifras | Vacío, con contenido, foco y con error |
| 5 | Selector | Qué banda pone una pieza, la ciudad | Los mismos |
| 6 | Opciones: una entre varias, y casillas | «Nos vale» o «traemos lo nuestro», el resultado, qué bandas usan una pieza | Sin marcar, marcada, foco y con error |
| 7 | Fecha y hora | El día, la fecha límite, los horarios | Los del campo de texto |
| 8 | Etiqueta de estado | La hoja, el trato, el tablón. Una palabra y una forma, y el color solo refuerza | Uno por estado, con y sin tensión |
| 9 | Fila de lista | Una pieza en la hoja, un concierto en la lista, un «se busca» en el tablón, una respuesta recibida | Reposo, foco y pulsada |
| 10 | Aviso | «Sin conexión», «guardado», un error, la espera mientras despierta la API | Información, tensión y error |
| 11 | Dato con su rótulo | La hora, la dirección y el teléfono, en grande, en la vista del día y en el trato | |
| 12 | Barra de página | La cabecera con volver y, abajo, las acciones al alcance del pulgar | Con una acción y con dos |

- **Son doce.** Se diseñan en las sesiones de diseño 1, 2 y 3 (#20, #26 y #27), que dejan sus fichas en la foto del contrato antes de que nadie implemente. Diseñar por adelantado no rompe la regla de no construir lo que no se necesita: diseñarlo no es implementarlo.
- **La etiqueta de estado recibe la palabra y la forma desde fuera.** Qué palabra corresponde a cada estado de un trato lo decide el recorrido, no el componente UI.
- **El mensaje de error deja debajo el mismo espacio que tiene encima.** `space.field.message`, 8 px, sin token nuevo, en el campo de texto, el selector, la fecha y hora y el mensaje bajo un grupo de opciones. Se resuelve en el componente UI, no pantalla a pantalla. Decidido en la pregunta 198.

#### El ciclo de un componente UI

Decidido en la pregunta 52 y corregido en la 146 (15 de diciembre): un componente UI no llega a `packages/ui` hasta que lo usa una segunda pantalla. Mientras solo lo usa una, vive en `apps/web/src/features/<recorrido>/ui/`. El ciclo completo, con sus pruebas, está en [`docs/agents/testing/web/ui-component-unit-tests.md`](../agents/testing/web/ui-component-unit-tests.md). En corto, con un commit atómico por paso y las comprobaciones en verde en cada uno:

1. **Primera pantalla.** Se diseña y su ficha queda en la foto del contrato. Se implementa dentro de la vista, con la prueba de la página primero. Con la prueba en verde, al reordenar, se extrae a `ui/` de su recorrido y la misma prueba vuelve a pasar. No se toca `packages/ui`.
2. **Segunda pantalla.**
   - **Ya está en `packages/ui`:** se usa desde el paquete. Si necesita ampliarse, se copia dentro de `ui/` del recorrido nuevo y se amplía hasta que su prueba de la página pase; después la variante se lleva al paquete.
   - **Vive en `ui/` de otro recorrido (caso 2a):** nunca se importa desde fuera de ese recorrido, tampoco por su índice. Se copia al `ui/` del recorrido nuevo y se usa ahí, con el ciclo de la prueba de la página, hasta verde. Se amplía en la copia si hace falta. Después se hace el DRY en `packages/ui`: una sola versión sube al paquete con sus pruebas unitarias y sus historias, los dos recorridos la importan del paquete, se borran las dos copias y pasan todas las pruebas.
3. **Las pruebas unitarias y las historias se escriben al llegar a `packages/ui`,** no antes. En `ui/` lo cubre la prueba de la página.

Lo que sigue valiendo de la 52:

- **La extracción a `ui/` va en el mismo ticket que la pantalla,** como paso de reordenar.
- **La copia no sale del ticket.**
- **Un estado diseñado que ninguna pantalla usa todavía no está en el componente.**
- **Nada que la ficha no diga.**

Lo que la 146 cambia de la 52: la 52 subía el componente al paquete en el ticket de su primera pantalla, con pruebas unitarias e historias. Ahora sube en el ticket de la segunda.

Qué cambia en los tickets:

- **Un componente UI ya no tiene ticket propio.** Los doce tickets, #39 y #44 a #54, se cerraron el 8 de diciembre. Sus criterios propios están copiados en los tickets de las sesiones de diseño (#20, #26 y #27), camino de la ficha de cada componente.
- **Lo que le falta a cada componente no lo lleva un ticket.** Lo dice la comprobación del ticket de Storybook (#25, E6): compara por nombre las historias con los estados de la ficha, falla si una historia no tiene su estado en la ficha y lista, sin fallar, los estados de la ficha que todavía no tienen historia.
- **Las cinco pantallas no esperan a ningún ticket de componente.** Las fichas están fusionadas antes de la primera pantalla: #59 espera al #33, y este a #26 y #27, que esperan al #20. Las cinco van en cadena (#59, #61, #62, #63, #66), así que no corren dos a la vez.
- **El patrón que iba a dejar escrito el botón (#39) es este ciclo.** La primera pantalla, #59, es el ejemplo de referencia.
- **Riesgo aceptado: la #59 crece.** Hace nacer el botón, el campo de texto y el aviso, con sus pruebas unitarias, sus historias y la lectura de sus nodos, y puede no caber en una sesión. Es la ejecución que se mide, con vueltas, retrabajo y tokens en el registro de ejecuciones. Si no cabe, se parte entonces.


Lo que se queda fuera, y por qué:

| No entra | Por qué | Qué se hace en su lugar |
|---|---|---|
| Diálogo modal | Es de los componentes más difíciles de hacer accesibles | Confirmar es un paso propio: una pantalla, una pregunta |
| Aviso que desaparece solo | Nada caduca: es una regla de la dirección visual | El aviso se queda hasta que deja de ser cierto |
| Esqueleto de carga animado | Ningún movimiento que no informe | El aviso de espera, con texto |
| Pestañas, acordeón, menú desplegable, tabla, paginación | Ninguna pantalla del núcleo los pide | Listas, y una pregunta por pantalla |
| Texto emergente al pasar el ratón | Se usa con el pulgar | El texto está siempre a la vista |

Lo que no es un componente UI aunque se diseñe: la tarjeta pública del «se busca», el resumen de un trato, la lista de piezas de la hoja y el mensaje para enviar a mano. Son vistas de su recorrido, hechas con componentes UI.

El orden de diseño:

| Sesión | Qué se diseña | Para qué va primero |
|---|---|---|
| 0 | La evaluación de la herramienta | Sin ella no hay sesión 1 |
| 1 | Los tokens en los dos temas, con el contraste medido, y el botón y el enlace | Todo lo demás se enlaza a los tokens, y el botón lo usan todas las pantallas |
| 2 | La etiqueta de estado, la fila de lista, el dato y el aviso | Son lo que pide la hoja, que es el primer recorrido |
| 3 | El campo, el selector, las opciones, la fecha y hora, la barra de página y los pictogramas | Los formularios |
| Después | Las pantallas, recorrido a recorrido: la hoja, el «se busca» con su respuesta y su tarjeta, el trato, la identidad, la lista de conciertos, el tablón y la consulta sin cobertura | En el orden de los hitos |

Dos cosas que la primera sesión tiene que resolver:

- **Las dos familias tipográficas.** Tienen que ser libres, servirse desde el propio producto y pesar poco. La voz de trabajo es Atkinson Hyperlegible Next, decidida en la pregunta 96. La voz de las ciudades es Barlow Condensed, decidida en la pregunta 100.
- **La palabra del estado cuando un trato se cancela.** Decidido en la pregunta 97: «Cancelado». `04-direccion-visual.md` decía «Falló», que es la palabra del resultado.

### Los tres anchos

Decidido por David el 14 de diciembre, en la pregunta 138, al ver las primeras láminas de la sesión de diseño 4 (#33): todas eran de móvil.

Las reglas están en `docs/agents/contract-photo.md`, «Los tres anchos», desde el 17 de diciembre (pregunta 170). Aquí queda el porqué.

- **Lo que no había.** Ningún ticket, ningún criterio y ningún token hablaban de una pantalla ancha. La ficha del texto lo tenía apuntado como hueco: no define el ancho de la columna en una pantalla ancha. Las tres primeras sesiones de diseño dibujaron a 390 px y a 320 px.
- **Lo que cambia.** Cada sesión de diseño de pantallas (#33, #41, #57 y #60) dibuja cada pantalla en los tres anchos, y cada ticket de pantalla la construye en los tres. La pasada de accesibilidad (#86) los recorre. Los tickets con pantalla que no citan foto (#64, #74, #75, #78 y #84) llevan el criterio desde la pregunta 145.
- **Lo que cuesta, sin medir.** Las cuatro sesiones de diseño de pantallas crecen, y la semana del 14 ya era la más cargada para David. Es estimación de Fable: no se ha vuelto a medir el alcance.

### La cabecera y la marca

Salió en la sesión de diseño 4 (#33), el 15 de diciembre. David, al ver las pantallas: al producto le falta identidad; arriba solo hay un título, y no se sabe qué producto es ni quién habla. Es la pregunta 143.

- **Se parte en dos.** La cabecera es estructura: va en todas las pantallas y en los tres anchos, y añadirla después de la foto obligaría a redibujarlas. Se dibuja ahora, dentro del #33. El símbolo, el logotipo y el nombre definitivo son la decisión D41, con su ticket, y no bloquean el MVP.
- **No se diseña ni el símbolo ni el logotipo, pero las pantallas se diseñan contando con ellos.** La marca tendrá dos partes: un símbolo cuadrado a la izquierda, que tiene que aguantar solo como icono de pestaña y como pantalla de arranque, y el nombre a la derecha. Las pantallas llevan su hueco, y cada parte se puede usar sin la otra.
- **El nombre se escribe en la familia de la voz de las ciudades, en su peso 500,** para que no se confunda con un nombre de ciudad, que va en el 700. David propone además redondear los bordes de las letras, para que hablen el idioma de los pictogramas: eso es dibujo del logotipo, y es de D41. `04-direccion-visual.md` reservaba esa voz a la lista de una gira y a la tarjeta del «se busca»: se corrigió el 15 de diciembre.
- **El nombre es «noroadie».** Lo decidió David el 26 de diciembre (pregunta 277, #448). Lo que lee el usuario dice «noroadie» desde el 27 de diciembre (#475).
- **El nombre provisional era «bookliner».** Lo propuso David. Sustituye a «backline» en lo que lee el usuario. El repositorio, el dominio y los documentos siguieron llamándose backline: renombrarlos por un nombre provisional era trabajo que se repetiría.
- **La marca, de momento (pregunta 282, D41).** Lo decidió David el 27 de diciembre, tras las once pruebas gráficas del #179. Cierra D41 como decisión provisional: basta para dibujar.
  - **El logotipo es `noroadie` en Jost, peso 750, en minúsculas,** con un mando de ampli en lugar de la primera «o». El mando es alto como la «d» y lleva aguja, no punto. Era Futura Bold hasta el 29 de diciembre (pregunta 286).
  - **De día,** el aro va en el color de la marca, sin relleno, con la aguja oscura. **De noche,** el mando lleva el relleno blanco de la app, con la aguja oscura. El ámbar se queda fuera: en la app significa que hay algo en juego.
  - **El isotipo es el mando solo.** No hay monogramas: serían una tercera marca que mantener.
  - **Cambia dos cosas de esta sección.** El nombre ya no va en la voz de las ciudades en su peso 500, y el símbolo ya no va a la izquierda del nombre, sino dentro de él. La ficha de la cabecera, `contract-photo/page-header/page-header.md`, lleva ya el logotipo (pregunta 287).
  - **El logotipo va dibujado en SVG:** la web no carga la letra. Los ficheros, las medidas, el tamaño mínimo y la zona de respeto están en `contract-photo/brand/`.
  - **El dibujo se cerró el 29 de diciembre (pregunta 286, #496).** El aro mide el 82 % del palo de la «d». La aguja sale del centro y es de punta recta. A menos de 24 px, el isotipo lleva un dibujo propio.
  - **En la cabecera (pregunta 287, #497),** el logotipo mide 28 px de alto en móvil y en tablet. En escritorio mide 40, con más aire alrededor y a la izquierda de la ventana. Las medidas están en la ficha.
  - **Las aplicaciones de la marca** están en el #495.
  - **Qué se renombra sigue abierto:** el repositorio y los documentos se llaman backline. Está apuntado en el #495. **Fecha tope:** antes de hacerlo público.
- **Dónde aparece la cabecera.** En escritorio, siempre. En móvil y en tablet, solo donde no hay una tarea en curso: identificarse, la lista de conciertos y la página pública. Una pantalla con tarea en curso no lleva marca en esos dos anchos: se descartó llevar solo el símbolo. El nombre lleva a la lista de conciertos y no es el título de la pantalla. Decidido el 15 de diciembre.
- **La marca lleva color, y es el de calma de la pregunta 142.** Fable y la otra voz de la sesión lo desaconsejaron: un color que está en la cabecera deja de decir «esto está resuelto» en una lista. Lo decidió David. Con la decisión de arriba, en móvil y en tablet la marca y una lista no coinciden casi nunca en la misma pantalla. El valor del color sigue abierto.
- **Lo que cuesta.** La barra de página es un componente con foto: llevar la marca cambia su ficha y sus capturas. Sin medir.

### La foto del contrato

Fijado por Fable como provisional. David la verá entera en la primera sesión de diseño y puede cambiarla ahí.

Es lo que queda en el repositorio de cada cosa diseñada, y es lo que lee un agente. Quien implementa lee también la herramienta de diseño, pero solo los nodos que registra la ficha, por su identificador. Lo decidió David el 8 de diciembre, al revisar la PR #89, y está en la pregunta 54. El cómo está en `docs/agents/contract-photo.md`.

| Pieza de la foto | Qué es |
|---|---|
| Los tokens | Un solo fichero JSON para todo el producto, con las dos capas y los dos temas, sacado de la herramienta de diseño. De él salen las propiedades de CSS |
| La ficha | Un fichero por componente UI o por pantalla: para qué sirve, su anatomía, sus variantes y estados, a qué token va cada propiedad, cómo se usa con teclado y con lector de pantalla, sus textos y lo que no hace |
| Las capturas | Una imagen por estado, de día. No se sacan en la sesión de diseño: se sacan al implementar la vista, o cuando el componente llega a `packages/ui` (pregunta 208) |
| Los pictogramas | En SVG |
| Los correos del trato | El texto de cada correo: asunto, cuerpo, quién lo recibe y cuándo se envía. Una ficha, `contract-photo/deal-emails/`, sin capturas: no hay diseño de interfaz que fotografiar (pregunta 199) |

- **No depende de la herramienta.** Es lo que permite cambiar de herramienta de diseño, o migrar a Figma, sin tocar el código.
- **Aprobarla es fusionar su PR.** Esa PR solo toca la carpeta de diseño. Es un ticket de David. Bloquea solo el acabado de la interfaz que la necesita, no su construcción.
- **«Sin prototipo no hay código de interfaz» está suspendida, como excepción, desde el 23 de diciembre (pregunta 254).** Un ticket de producto se entrega en tres pasos: la API con lo ya decidido, los datos pintados en la web con sus pruebas, y el acabado cuando el diseño está listo. Lo que la foto no dice se construye provisional y se apunta; si después el diseño lo cambia, se repiten los dos primeros pasos. Un ticket al que solo le falta el acabado no bloquea a los que dependen de él. Cómo se construye lo provisional está en `docs/agents/contract-photo.md`, «Lo que la foto no dice todavía». Si se queda para siempre lo decide David el jueves 31, tras la demo.
- **Un agente no puede cambiarla.** Tiene la misma protección que las especificaciones.
- **Cada historia de Storybook tiene su estado en la ficha.** Una comprobación compara las dos listas por nombre y falla si una historia no está en la ficha. Los estados de la ficha que aún no tienen historia los lista sin fallar. El detalle es del bloque 7.
- **La comparación visual la hace David,** en la PR de interfaz, con la captura de la historia junto a la de la foto. Las capturas solo están para eso: que David no salte entre GitHub y la herramienta de diseño. Cuando el producto arranque en local con su base de datos de desarrollo, las capturas de la PR saldrán de él y las vistas dejarán de tener historias (pregunta 208). No se automatiza: la herramienta de diseño y el navegador no pintan igual, píxel a píxel.
- **Lo que las capturas no enseñan se mira con `/verify`,** la orden de Claude Code que arranca la web y la API en local y recorre lo que cambia una PR. La lanza David antes de fusionar una PR que cambia lo que una pantalla lee de la API o le envía. No la lanza la revisión externa, que es de solo lectura y no ejecuta el código de la PR. El comentario de las capturas se lo recordará, con el #409 (pregunta 255).

### La evaluación de Penpot

Decidido en la pregunta 45: se hace el martes 8, en primer plano, antes de la primera sesión de diseño. David: «sí, mañana». La pidió él: funcional y de migrabilidad a Figma.

Lo que ya se sabe de su servidor MCP, comprobado el 7 de diciembre en la documentación de Penpot:

| Qué | Lo que dice Penpot |
|---|---|
| Cómo se conecta | Se añade el servidor remoto a Claude Code y se autoriza con la cuenta. Después se abre un archivo en el navegador y se pulsa «MCP → Connect» |
| Qué exige mientras se trabaja | La pestaña del navegador con el archivo tiene que seguir abierta y activa |
| Qué herramientas da | Una ejecuta código sobre el archivo, como la de Figma. Otra exporta una forma, y en remoto está «limitada». Hay dos de consulta |
| Qué dice que se puede hacer | Crear tokens, generar variantes, ordenar componentes y crear pantallas |
| Límites | No declara ninguno. La página de precios habla de llamadas ilimitadas |
| Lo que no dice | Si el agente recibe una imagen de lo dibujado, que es lo que más importa |

La prueba, de unos 45 minutos y en primer plano. La cuenta de Penpot la crea David, y es quien conecta el servidor.

| # | Qué se prueba | Qué tiene que pasar |
|---|---|---|
| 1 | Conectar y ejecutar código | Fable crea un marco con un texto |
| 2 | Tokens | Dos capas y dos temas creados por código, y se cambia de tema |
| 3 | Un componente de verdad | Un botón con dos variantes y cuatro estados, con layout flexible y enlazado a los tokens |
| 4 | Ver lo dibujado | Fable recibe una imagen del componente en los dos temas, sin que David exporte nada |
| 5 | Aguante | 40 llamadas seguidas sin que salte ningún límite |
| 6 | Soltura | Cuánto tarda una vuelta de corrección y cuántas veces falla la herramienta |

La regla: si fallan la 4 o la 5, Penpot no vale. Si falla otra, se valora.

#### El resultado

Hecha el martes 8 de diciembre, con Fable 5.2 en esfuerzo alto, sobre un archivo vacío del plan gratuito. Los colores y las medidas de la prueba son de relleno, no decisiones de diseño.

| # | Qué se probó | Resultado |
|---|---|---|
| 1 | Conectar y ejecutar código | Pasa. El marco con su texto salió a la primera |
| 2 | Tokens | Pasa. Tres conjuntos, primitivos y semánticos de día y de noche, y dos temas, creados por código. Al cambiar de tema, todo lo enlazado cambia solo |
| 3 | Un componente de verdad | Pasa. Un botón con dos variantes y cuatro estados, con layout flexible y cada propiedad enlazada a su token: relleno, trazo, grosor, radio, espacios, tamaño de letra y opacidad. Una instancia crece sola con un texto más largo |
| 4 | Ver lo dibujado | Pasa. Fable recibe la imagen de un marco en los dos temas, sin que David exporte nada |
| 5 | Aguante | Pasa. 42 llamadas seguidas, sin ningún límite |
| 6 | Soltura | Buena. Una vuelta de corrección son dos llamadas, el cambio y la imagen, de entre uno y cinco segundos cada una. Cuatro tropiezos en 42 llamadas, ninguno grave |

Los cuatro tropiezos, para no repetirlos:

- **Un token no puede ser a la vez valor y grupo.** `color.fondo` y `color.fondo.alzado` no caben juntos. El error fue de Fable y el mensaje, claro. La llamada que falla no deshace lo que ya había creado: hay que leer el estado antes de reintentar.
- **La utilidad que crea las variantes añade una propiedad de más,** «Property 3». Se quita en una llamada.
- **Cambiar el valor de un token no repinta las formas** hasta que se cambia de tema.
- **Exportar la página entera devuelve una imagen en blanco.** Exportar un marco concreto funciona siempre.

Una cosa que no es un tropiezo: el texto claro sobre fondo oscuro se ve algo más grueso que el oscuro sobre claro, con el mismo peso. Pasa en las imágenes que recibe Fable y también en la pantalla de David, que lo da por un efecto óptico.

**Decidido en la pregunta 51: se diseña con Penpot.** David: «sí, apúntalo y abre el PR».

#### Después de la decisión: leer un nodo

El #8 pedía cinco pruebas más, para saber si Penpot permite las rutinas de fidelidad de interfaz (#90). Fable no leyó esa petición antes de evaluar. Se hicieron el mismo martes 8, con el ticket ya cerrado, sobre el botón de la prueba.

| Prueba | Resultado |
|---|---|
| Verificar un nodo | Pasa. Los ocho nodos apuntados en un registro se recuperan por su identificador, con su variante y su estado. También uno que está en una página distinta de la abierta. Un identificador que no existe no devuelve nada |
| Barrer un componente UI | Pasa. Una sola llamada devuelve, de los ocho nodos: el token de cada propiedad, el relleno, la separación, cómo se reparte el espacio, y la familia, el peso, el tamaño y el interlineado del texto |
| El token del relleno | Pasa. Se lee de vuelta con su nombre |
| Guardar una captura | Pasa, sin subir ninguna. La imagen de un nodo llega a la sesión y queda como fichero PNG en la máquina, sin que David exporte nada. Llevarla al repositorio es copiarla. Las de la prueba no se han subido, porque sus valores son de relleno. Por código sale también al doble de tamaño |
| Lo que gasta un componente UI | Contado. El botón entero, en los dos temas, costó 6 llamadas: dibujar los ocho estados, hacerlos variantes, quitar la propiedad de más, una imagen de día, el cambio de tema y una imagen de noche. Más dos consultas a la documentación de la API |

Lo que sale de ahí:

- **El nombre no distingue un estado.** Los ocho nodos se llaman igual. El estado está en las propiedades de la variante, y es lo que hay que comparar al verificar un nodo.
- **Los valores que se leen son los del tema activo.** El nombre del token no cambia con el tema. El valor en cada tema sale del fichero de tokens, sin cambiar de tema para leer.
- **Leer es barato:** verificar los nodos de un componente UI es una llamada, y barrerlo, otra.
- **Fotografiar es lo caro.** Una imagen por estado y por tema serían 16 llamadas más para el botón: 22 en total.
- **El criterio de las 40 llamadas, contra esa medida.** La sesión de diseño más cargada es la tercera, con seis componentes UI: unas 130 llamadas con la cuenta del botón, sin las correcciones. Lo comprobado son 42 seguidas, y 47 en todo el día, sin ningún límite. No se han lanzado 130 seguidas, y el criterio no se ha cambiado: lo decide David.

### La migrabilidad de Penpot a Figma

| Qué | ¿Se lleva a Figma? | Cómo |
|---|---|---|
| Los tokens, con sus dos capas y sus dos temas | Sí | Penpot los exporta en JSON con el formato del grupo de diseño del W3C. Secundario: Figma tiene una importación nativa de ese formato desde diciembre de 2025, con fallos según su foro |
| Los iconos y las formas | Sí | Como SVG |
| Los componentes, con sus variantes y su layout | No, directamente | No se ha encontrado ningún conversor de Penpot a Figma. El oficial va en el otro sentido. Hay que redibujarlos |

- **Migrar es redibujar, no convertir.** Lo que lo abarata es la foto del contrato, que no depende de la herramienta: los tokens en JSON, los iconos en SVG y una ficha por componente con su anatomía, sus variantes, su layout y a qué token va enlazada cada propiedad. Con esa ficha, Fable redibuja en Figma con un guion.
- **Lo que costaría.** Un mes de Figma de pago, porque redibujar gasta llamadas, y en torno a medio día de primer plano para los doce componentes UI. Estimación de Fable.
- **Lo que comprobó la evaluación:**
  - **Los tokens salen en JSON por código,** con las dos capas, las referencias entre ellas y los dos temas. Los saca un guion de Fable leyendo el archivo, porque el servidor no ofrece la exportación de Penpot. Esa exportación, la del formato del W3C, queda sin probar.
  - **Los tipos y los valores son los de Penpot:** `spacing`, `borderRadius` o `fontSizes`, y números sin unidad. Lo tiene que saber quien saque de ahí las propiedades de CSS.
  - **La ficha del botón sale completa por código:** variante, estado, layout y qué token va en cada propiedad. Basta para redibujarlo.
  - **El CSS que genera Penpot no sirve para la foto:** trae los valores resueltos, sin los nombres de los tokens.
- **Lo que no se puede probar este mes:** importar en Figma. El cupo está gastado.

Los planes, como quedan:

| Plan | Qué es | Cuándo entra |
|---|---|---|
| A | Penpot. Pasó la evaluación el 8 de diciembre | En la primera sesión de diseño |
| B | Prototipos en código: HTML y CSS con los tokens, en una carpeta aparte que no se despliega, fotografiados con Playwright | Si Penpot deja de servir |
| Descartado | Figma gratuito, por las 20 llamadas. Figma de pago, por decisión de David. El plan Education, porque David no está matriculado en nada | |

- **Lo que David pide del flujo, sea cual sea el plan:** él dirige y Fable dibuja. «Ya estoy mayor para mover píxeles a mano, necesito un junior que cumpla mis órdenes». Ningún paso exige que David dibuje ni exporte nada.
- **Paper y pen.dev no entran:** su plan gratuito limita demasiado.

## Entorno de agentes y su deuda

En curso: es el bloque 7.

### El repositorio pasa a ser público

Decidido en la pregunta 47. David: «ok, público». Da gratis las reglas de rama, que impiden un push a `main`, y minutos de CI sin límite.

Antes de cambiar la visibilidad, Fable repasó el historial entero el 7 de diciembre: 59 commits, tres ramas y cuatro PR.

| Qué se buscó | Resultado |
|---|---|
| Secretos, claves o contraseñas | Ninguno |
| Datos privados en los ficheros actuales | Ninguno |
| Datos privados en los títulos, textos y comentarios de las PR | Ninguno |
| Datos privados en versiones antiguas de los ficheros | Sí. Los tres primeros días del historial conservan lo que David pidió retirar el 6 de diciembre: nombres de bandas y de salas, dos datos personales suyos y una forma de describir el proyecto. Se retiró de los ficheros, pero un historial guarda todas las versiones |
| Ficheros de terceros | Las skills copiadas llevan licencia MIT. Faltaba su aviso de licencia junto a ellas, y se añadió ese mismo día |
| Licencia del propio repositorio | No tiene. Sin licencia, lo publicado se puede leer pero no reutilizar |

- **Hacer público este repositorio tal cual publica esas versiones antiguas.** Fable propuso un repositorio nuevo con el historial limpio.
- **David decidió que no hace falta,** en la pregunta 48: esos datos le dan igual si se hacen públicos. Salen de fuentes públicas o son suyos. El repositorio se hace público como está.
- **La regla para lo que se escriba a partir de ahora no cambia:** sin nombres de bandas, salas ni personas.
- **Lo que le toca a David:** cambiar la visibilidad en los ajustes del repositorio.
- **Decisión abierta:** qué licencia lleva el repositorio. No tiene fecha.

### De dónde sale el entorno

Fijado por Fable como provisional, salvo lo que lleva pregunta. Es el método de un repositorio anterior de David, rehecho para TypeScript y Python: el método, no el código. Sigue un orden: primero lo que se puede comprobar con un programa, y un modelo solo para lo que no.

### Lo que lee un agente

- **`AGENTS.md`, en la raíz, es un índice corto.** Qué es el producto en tres líneas, los comandos para arrancar y probar cada parte, las reglas que nunca se rompen y los enlaces a las guías. `CLAUDE.md` tiene una línea, que lo importa.
- **Las guías están en `docs/agents/`,** una por tema y cortas: el servidor por dentro, la web por dentro, las pruebas, git y las PR, el dominio, los tickets, la foto del contrato y las especificaciones.
- **Cada ticket se basta solo.** Lo que hay que leer para hacerlo está enlazado en el ticket.
- **Una guía se añade cuando un agente falla por no saber algo,** no antes. Cada fichero de contexto cuesta atención.

### Las salvaguardas, en capas

| Capa | Cuándo corre | Qué hace |
|---|---|---|
| Antes de actuar | Cuando el agente va a ejecutar una orden o a escribir un fichero | Impide fusionar, empujar a `main`, forzar un push, saltarse los hooks de git y leer secretos. A una sesión de fondo le impide también escribir en las carpetas protegidas |
| Al editar | Después de cada fichero que el agente toca | Formato y lint de ese fichero. Avisa solo de los problemas nuevos |
| Al terminar | Cuando una sesión de fondo dice que ha acabado | Tipos, lint y pruebas de la parte tocada. Si falla, no puede parar. A los tres intentos el hook lo deja escrito en el ticket y le pone la etiqueta `agent-stuck`. En primer plano no frena (pregunta 85) |
| En la CI | En cada PR | Todo. Es la que manda |
| En GitHub | Siempre | `main` solo cambia por PR y con la CI en verde. Solo David fusiona. Un push que lleva un secreto se rechaza: el escaneo de secretos y su protección al hacer push están activos desde el 8 de diciembre |

- **Las carpetas protegidas** son las especificaciones, la foto del contrato y lo que las vigila: la configuración de las pruebas, del lint, de los hooks y de la CI.
- **Una ruta queda protegida desde que existe en `main`,** así que el ticket que la crea puede crearla.
- **Los tickets de agente del entorno y del esqueleto tienen que escribir en la configuración que vigila.** El permiso se lo da quien lanza la sesión, con una variable que el agente no puede cambiar desde dentro. No alcanza a las especificaciones ni a la foto (pregunta 83).
- **Un ticket de otro tipo que necesita cambiar esa configuración la cambia en un ticket «Entorno:» aparte,** con su propia PR, que se fusiona antes. Abrirle el permiso no basta: la CI rechaza su PR (pregunta 239).
- **Un interruptor que solo maneja David abre y cierra ese permiso.** Es un fichero que solo cuenta en su versión de `main`, y `main` solo cambia cuando David fusiona. Cerrado, ninguna sesión de fondo toca la configuración (pregunta 84).
- **El detalle está en `docs/agents/guards.md`.**
- **Las comprobaciones que vigilan esas carpetas corren con la copia de `main`,** para que una PR no pueda aflojar la regla que la revisa.
- **Qué PR cambia cada carpeta protegida lo dice el título del ticket que enlaza** (pregunta 91): «Entorno:» o «Esqueleto:» para la configuración que vigila, «Especificación:» para las especificaciones y «Diseño:» para la foto. El interruptor lo cambia una PR que no toca nada más.

Lo que comprueba la CI en cada PR:

| Parte | Comprobaciones |
|---|---|
| Web | Formato. Lint, con las reglas de importación entre capas, sin ficheros `utils`, sin textos escritos dentro de un componente y con las pruebas localizando por rol. Tipos. Pruebas unitarias y de pantalla. Las de Storybook, con interacción y accesibilidad. Que cada historia tenga su estado en la ficha, con la lista, sin fallar, de los estados de la ficha que aún no tienen historia. La compilación, y el peso del JavaScript contra un tope |
| Servidor | Formato y lint. Tipos. La regla de importación entre zonas. Pruebas unitarias y de integración contra PostgreSQL. El ensayo de cada migración, de ida y de vuelta. Las especificaciones ejecutables. Los mutantes del módulo de permisos, si la PR lo toca |
| Las dos | Que el contrato OpenAPI guardado es el que genera el código, y los tipos de la web, los que salen de él. Los sinónimos prohibidos del glosario. Que nadie ha tocado una carpeta protegida fuera de su tipo de PR. Que ninguna prueba se ha desactivado |

- **El tope de peso del JavaScript** se fija al medir el esqueleto desplegado. El punto de partida, medido el 12 de diciembre en el #38: la página pública de ejemplo, `/ejemplo`, carga 5 ficheros de JavaScript, que pesan 134 KB comprimidos con gzip y 450 KB sin comprimir. La pantalla de ejemplo con sesión carga 7, con 147 KB y 489 KB. Medido con la compilación de producción servida en local por `next start`, que comprime con gzip, sumando lo que el navegador recibe de cada fichero de JavaScript. Sin medir: lo desplegado en Vercel, que comprime con Brotli y debería pesar algo menos.
- **No hay avisos tolerados:** el lint empieza en cero y se queda en cero. En un repositorio nuevo no hace falta la regla del repositorio anterior, que solo impedía empeorar.
- **Lo que tarda la CI en el repositorio vacío,** como punto de comparación. Medido el 10 de diciembre en la PR #108, que toca las cuatro partes, en su primera ejecución y sin nada en caché: 48 segundos de principio a fin. Cada parte tiene entonces una sola prueba, y las salvaguardas, 123. La API aún no levanta PostgreSQL.

| Job | Segundos |
|---|---|
| Decidir qué partes toca la PR | 7 |
| La web | 31 |
| El paquete de componentes UI | 22 |
| La API | 21 |
| Las salvaguardas | 27 |
| El job final, el que exige `main` | 2 |

Los cuatro del medio corren a la vez. `pr-rules`, que corre con la copia de `main`, tarda unos 10 segundos: medido en la PR #109, la de prueba, que no se fusionó.

### Cómo trabajan los agentes de fondo

- **Un ticket, una rama, una copia de trabajo y una PR.** El agente nunca fusiona.
- **Un guion lanza cada agente.** Recibe el número del ticket, crea la copia de trabajo y la rama, arranca la sesión de fondo con el ticket como encargo y con el modelo que le toca, apunta la ejecución y pasa el ticket a En curso en el tablero (pregunta 90).
- **Quién los lanza:** la sesión de primer plano, al empezar cada día. Mira qué tickets están listos y sin bloqueos, y lanza hasta el tope.
- **Cuántos a la vez:** dos en la máquina de David para empezar, que tiene 8 GB. En los primeros tickets se miden la memoria y los tiempos, y se sube si aguanta. David pidió tantos como permitan el hardware y el plan.
- **PostgreSQL:** una sola instancia en Docker, con una base de datos por copia de trabajo. Su imagen, la oficial, se baja del espejo `mirror.gcr.io`: desde la nube, Docker Hub responde 429 (pregunta 242).
- **La nube, probada el 13 de diciembre** (D6, #40), con el #128 y su PR #155. Detrás hay una regla de David: «todos los tickets que no necesiten de mi toma de decisiones activamente deberían ser susceptibles de hacerse en la nube». Todo ticket de agente puede correr en la nube en cuanto su entorno esté preparado, con un guion de preparación de claude.ai/code (#156, pregunta 130), también los «Entorno:» y los «Esqueleto:», que necesitan `BACKLINE_GUARDS=1`. En la nube solo cabe como variable de un entorno, así que va en uno propio, «Backline Cloud Entorno», que David elige solo para esos tickets (pregunta 203; antes corrían siempre en su máquina). Hasta que el entorno esté preparado, todos corren en la máquina de David. El lanzador no puede abrir una sesión en la nube: `claude --cloud` exige una terminal en la que escribe una persona. La abre David con la orden que le prepara la sesión de primer plano, y la ejecución no queda en el registro. Qué tenía la sesión de la prueba, en el comentario del 13 de diciembre del #40. Sin probar: la herramienta de diseño conectada y cómo escribirse con otra sesión. **Un ticket atascado en la nube** recibe el comentario y `agent-stuck`, pero su tarjeta no pasa a Bloqueado: probado el 14 de diciembre, la nube solo alcanza las rutas REST del repositorio y el tablero es de la cuenta de David. Moverla pedía un workflow con un token con permiso sobre todos sus proyectos, y David eligió no tenerlo (#156).
- **Los puntos de choque** entre tickets paralelos son las migraciones y el contrato OpenAPI. Solo un ticket con migración está en marcha a la vez, y eso se escribe como bloqueo.
- **Cuando un agente se atasca,** comenta en el ticket qué intentó y le pone la etiqueta `agent-stuck`, que separa lo devuelto de lo que David ya tenía en su agenda (pregunta 86). El hook de «al terminar» lo pasa además a la columna Bloqueado del tablero de tickets (pregunta 89).

Con qué modelo, para empezar. David pidió el ajuste más barato que no pierda calidad, así que esto es un punto de partida que el registro corrige:

| Trabajo | Modelo de partida | Esfuerzo |
|---|---|---|
| Sesiones de primer plano con David: diseño, especificaciones y los tres primeros tickets del entorno | Fable 5.2 | Alto |
| Tickets de la puerta de riesgo: permisos, identidad, migraciones y página pública | Fable 5.2 | Alto |
| El resto de tickets marcados «el más capaz»: despliegue y consulta sin cobertura | Opus 5.5 | Alto |
| Tickets marcados «el intermedio»: recorridos, con los componentes UI que nacen en ellos, y el entorno desde el 20 de diciembre | Sonnet 5.5 | Medio |
| Textos, documentación y tareas menores | Haiku 5.5 | Medio |

- **De dónde sale.** De la guía de modelos que acompaña a Claude Code, con fecha de 3 de noviembre de 2026: en Fable 5.2 recomienda empezar en esfuerzo alto y subir solo donde se mida una mejora, y en Sonnet 5.5, empezar en medio para programar con agentes. Qué modelo rinde mejor en cada tipo de ticket de este proyecto no está medido: lo dirá el registro.
- **Cuánto gasta cada uno.** Por precio de la API, Fable 5.2 cuesta el doble que Opus 5.5 y cuatro veces lo que Sonnet 5.5. Sin comprobar cómo pesa cada modelo en los límites de la suscripción de David.
- **La regla para bajar:** si un tipo de ticket sale verde a la primera varias veces seguidas, baja un escalón. Si vuelve a David, sube.
- **Lo que el registro ha corregido.** El 20 de diciembre (D25, #37), «Entorno:» bajó a El intermedio: con Opus, 16 ejecuciones a 3,86 $ y 16 PR verdes a la primera; con Sonnet, 21 a 0,59 $ y 21 verdes, un atasco con cada uno. La revisión externa pide más arreglos a las PR de Sonnet, pero cada vuelta cuesta menos de 0,30 $.

### El registro de ejecuciones

Cada ejecución deja un fichero con: el ticket, el modelo, lo que duró, el coste que informa la herramienta, cuántas veces la frenó un hook, si la CI salió verde a la primera y cuántas vueltas de revisión pidió David.

Tres números se miran cada semana:

1. Cuántas PR no tienen nada que arreglar en la revisión externa. Hasta el 29 de diciembre era cuántas salen verdes a la primera, que ya no distinguía una semana de otra: 83 de 84 la del 21 (pregunta 285).
2. Cuántos tickets vuelven a David.
3. Cuánto cuesta un ticket de cada tipo.

Con ellos se decide si un tipo de ticket baja de modelo, y si una guía falta o sobra. El registro solo apunta los agentes locales: lo de los de la nube se mira en GitHub, y su coste no se conoce.

### La deuda: lo que no entra

| No entra | Qué se pierde | Cuándo se revisa |
|---|---|---|
| Comprobar con un programa que la prueba se escribió antes que el código | Hoy se pide en `AGENTS.md` y se mira por muestreo en el registro | Si el muestreo enseña que no se cumple |
| Comparar capturas de Storybook entre versiones | Un cambio visual sin querer solo lo ve David | Cuando haya más de un recorrido terminado |
| Pruebas de extremo a extremo antes de fusionar | Un recorrido roto se ve después de desplegar | Antes de que lo use otra persona |
| Un segundo agente que revise cada PR | Una revisión más antes de la de David | Si las tres capas deterministas dejan pasar fallos |
| Medir el entorno con y sin cada salvaguarda | Saber cuál aporta de verdad | Después del 31 |
| Los avisos por fecha | Recordar la reconfirmación | Antes del primer trato con otra persona |

## Tickets

Aprobado por David en la pregunta 50 y publicado el 8 de diciembre. David: «sí; si más adelante nos parecen grandes, los romperemos».

### La configuración

Hecha el 7 de diciembre, con la skill de configuración.

- **Los tickets y la especificación son issues de GitHub.** Está en `docs/agents/issue-tracker.md`.
- **Hay dos etiquetas, ya creadas:** `ready-for-agent` y `ready-for-human`. Está en `docs/agents/triage-labels.md`. El 10 de diciembre se añadió la tercera, `agent-stuck` (pregunta 86).
- **El dominio es un solo contexto.** Está en `docs/agents/domain.md`.
- **`AGENTS.md` existe ya, con lo mínimo,** y `CLAUDE.md` lo importa. La skill pedía preguntar cuál de los dos crear; el encargo de David ya lo decía. El primer ticket del entorno lo completa.

### Cómo están hechos

- **La especificación del MVP es un issue,** y cada ticket es un subissue suyo.
- **Cada ticket entrega un comportamiento que se puede ver o comprobar,** del SQL a la pantalla, con criterios de aceptación que se marcan con sí o no.
- **Los bloqueos son las dependencias nativas de GitHub.** Un ticket está libre cuando todos los que lo bloquean están cerrados.
- **Si la foto del contrato no está aprobada cuando un ticket queda libre,** se parte en dos: primero el servidor y después la pantalla.
- **Las costuras de prueba** son las de la pregunta 31: en la web, la pantalla; en el servidor, la ruta HTTP contra PostgreSQL; en el sistema, el guion de la demo sobre lo desplegado.
- **Los identificadores del plan** (E1, H1, D12…) salen en este documento y en el rastro. El número de issue de cada uno está en «Dónde está cada ticket». Qué entrega cada ticket y qué lo bloquea está en su issue: las tablas que lo copiaban aquí se quitaron el 17 de diciembre (pregunta 170).
- **Los hitos son milestones de GitHub,** con su fecha.

### La doble vía, por semanas

| Semana | Primer plano: David y Fable | Fondo: agentes | Hito |
|---|---|---|---|
| Del martes 8 al domingo 13 | Evaluar Penpot. Los tres primeros tickets del entorno. Las tres sesiones de diseño de los componentes UI. Las cuentas. La matriz de permisos. El diseño de la identidad y de la hoja | En cuanto se fusiona el primer ticket: los esqueletos de la API, la web y el paquete de componentes UI. Después, el resto del entorno, el despliegue y la prueba de la consulta sin cobertura | Entorno listo el jueves 10. Esqueleto desplegado el sábado 12 |
| Del lunes 14 al domingo 20 | El diseño del «se busca», del trato y del resto. Las especificaciones de la página pública, las migraciones y los eventos. La defensa de los permisos | La identidad y los permisos. La hoja entera. El «se busca», su página pública y la respuesta. La lista de conciertos | La hoja cabe el jueves 17 |
| Del lunes 21 al domingo 27, con el 24 y el 25 libres | Las defensas de la página pública y de las migraciones. Las decisiones del martes 22. La revisión manual de accesibilidad. La prueba en dos móviles | El trato entero. La consulta sin cobertura. El concierto de ejemplo y el guion de la demo. Los eventos. Las pasadas de accesibilidad y de peso | Del «se busca» al trato el martes 22. Núcleo completo el domingo 27 |
| Del lunes 28 al jueves 31 | El vídeo de la demo. La especificación y la defensa de los permisos | Solo arreglos | Congelación el lunes 28. Demo el jueves 31 |

En todo momento hay trabajo de fondo que no depende del primer plano, salvo la mañana del martes 8, hasta que se fusione el primer ticket del entorno.

### Dónde está cada ticket

La especificación del MVP es el issue #5. Todos los tickets son subissues suyos.

| Grupo | Identificador del plan y número de issue |
|---|---|
| Entorno | E1 #6, E2 #18, E3 #19, E4 #23, E5 #24, E6 #25, E7 #30, E8 #31, E9 #56, E10 #94, E11 #139, E12 #140, E13 #142, E14 #146, E15 #149, E16 #152, E17 #186, E18 #187, E19 #192, E20 #199, E21 #200, E22 #201 |
| Esqueleto | S1 #21, S2 #28, S3 #22, S4 #38, S5 #43, S6 #148 |
| Componentes UI | Sin tickets: se cerraron el 8 de diciembre. B1 #44, B2 #45, B3 #39, B4 #46, B5 #47, B6 #48, B7 #49, B8 #50, B9 #51, B10 #52, B11 #53, B12 #54 |
| Identidad y permisos | I1 #29, I2 #59, I3 #55 |
| Hoja | H1 #61, H2 #62, H3 #63, H4 #66, H5 #64, H6 #362 |
| «Se busca» | Q1 #65, Q2 #67, Q3 #70, Q4 #71, Q5 #327, Q6 #332, Q7 #344, Q8 #374 |
| Trato | T1 #72, T2 #73, T3 #74, T4 #78, T5 #75, T6 #84 |
| Lo demás | L1 #68, O1 #76, O2 #79, X1 #80, V1 #81, A1 #85, A2 #86 |
| De David | D1 #7, D2 #8, D3 #20, D4 #9, D5 #26, D6 #40, D7 #10, D8 #27, D9 #32, D10 #33, D11 #34, D12 #41, D13 #57, D14 #35, D15 #58, D16 #60, D17 #36, D18 #69, D19 #11, D20 #42, D21 #82, D22 #77, D23 #87, D24 #83, D25 #37, D26 #12, D27 #13, D28 #14, D29 #15, D30 #16, D31 #17, D32 #95, D33 #96, D34 #99, D35 #102, D36 #116, D37 #117, D38 #118, D39 #145, D40 #151, D42 #193, D43 #543 |

## Riesgos para el 31 de diciembre

Ordenados por lo que pueden costar.

| Riesgo | De dónde sale | Qué hay previsto |
|---|---|---|
| El camino crítico no tiene más holgura que los tres días de congelación | La estimación del bloque 2 | El orden de recorte: el tablón ya cayó, el lunes 21 (pregunta 212). Si algo más tiene que caer, cae antes la gira que el trato (pregunta 156) |
| Leer sin cobertura con Next.js está sin comprobar sobre lo desplegado | Depende de una librería de terceros con esta combinación de versiones. En local, sobre una compilación de producción, funcionan los tres primeros casos con dos ajustes a Serwist (#43, el 14 de diciembre) | Las pruebas de extremo a extremo de los casos 1 y 2 tras cada despliegue, el caso 3 comprobado por David el 15 de diciembre, y la salida de la página estática. El iPhone queda sin probar (pregunta 214). Ver «Lo que dio la prueba temprana» |
| Las pantallas se diseñan y se construyen en tres anchos, y el alcance se midió con uno | La pregunta 138, del 14 de diciembre | Sin medir. Lo primero que se sabrá es cuánto crece la sesión de diseño del #33 |
| La sesión de diseño pide más criterio de David del previsto, y la revisión externa encuentra arreglos en cada PR de agente | El checkpoint del 15 de diciembre: los agentes fusionan de 7 a 12 PR al día, las horas de David que quedan hasta el 27 son unas 50 y lo que tiene con fecha suma unas 53 | El camino de Alicante primero, D16 partido en dos y la revisión externa antes de David, E19. Pregunta 156 |
| La semana del 14 es la más cargada para David | Diseño casi a diario, tres especificaciones y una defensa | Las defensas no bloquean la demo, y las consultas de eventos son lo primero que se aplaza |
| La API gratuita tarda en torno a un minuto en despertar | El plan gratuito del proveedor | Las tres medidas que lo tapan, y el plan de pago, que se decide antes de abrir el producto (#137) |
| El correo sale de un dominio recién comprado | `noroadie.com` es del 26 de diciembre | Basta para la demo. Puede acabar en correo no deseado |
| Solo caben dos agentes a la vez en la máquina de David | Tiene 8 GB de memoria | Probar la nube con el primer ticket de agente que esté listo (#40), el viernes 11 |
| Nada impide por norma un push a `main` hasta que el repositorio sea público y estén los hooks | El plan gratuito de GitHub en un repositorio privado | Son los dos primeros pasos del martes 8 |
| Varias piezas del stack acaban de cambiar de versión mayor | TypeScript 7, Storybook 11, Vitest 5 y PostgreSQL 19 | El primer ticket del entorno comprueba juntas las versiones elegidas |
| Las especificaciones las escribe un agente | David cambió quién las escribe | Su cambio a mano antes de aprobar cada una, y las cuatro defensas sin agente |

### Lo que esta sesión cierra de `03-solucion.md`

| Decisión abierta allí | Cómo queda |
|---|---|
| Si el alcance cabe en el plazo | Medido. Cabe con la lista cerrada del bloque 2, sin holgura |
| Cómo se comprueba la identidad | Por correo, con un enlace y un código |
| Por qué canal llegan los avisos | Por correo, y solo los que salen de un hecho |
| Cuánto puede pesar una página | Sigue sin cifra. Se fija al medir el esqueleto desplegado |
| Las condiciones de uso y la política de datos | Siguen abiertas, con su ticket y su fecha tope. Lo mínimo de la política de datos entra en la entrega del 31 (pregunta 263): #418, #419 y #421. Su texto es provisional y se itera en el #444 (pregunta 268). El borrado a mano (#420) espera a la primera petición (pregunta 266) |

## Rastro de la entrevista

Está en `05-plan-rastro.md`, desde el 17 de diciembre (pregunta 170). «Pregunta N del plan» remite allí.
