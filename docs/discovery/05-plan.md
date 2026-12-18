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
| Congelación | Lunes 28 | Desde aquí solo arreglos, revisión de accesibilidad a mano y ensayo de la demo |
| Demo | Jueves 31 | Los diez criterios de `03-solucion.md` |

- **El margen son tres días.** Del 28 al 30 se arregla, no se construye.
- **El 24 y el 25 no cuentan.** Si un hito anterior se retrasa, no se recupera en esos dos días.
- **El camino de Alicante va primero (pregunta 156, 15 de diciembre).** Lo que hace falta para reconstruir Alicante de la hoja al resultado, el criterio 2 de `03-solucion.md`, va antes que el resto: la identidad (#59), la hoja (#61, #62, #63 y #66), el «se busca» (#65, #67 y #70), el trato (#72, #73, #74 y #75) y la consulta sin cobertura (#76). Quedan detrás copiar una hoja (#64), la lista de conciertos y la gira (#68), el tablón (#71), cancelar un trato (#78), no perder lo escrito (#79), el mensaje a mano (#84) y el concierto de ejemplo (#80). Si algo más tiene que caer, cae antes la gira, el criterio 4, que el trato. Aceptado «de momento»: se revisa el martes 22, con el hito «Del «se busca» al trato».

### Doble vía, primer reparto

Es el reparto de la pregunta 24. El definitivo sale del desglose de tickets.

| Semana | Vía de fondo: agentes | Primer plano: David y Fable |
|---|---|---|
| Del 7 al 13 | Entorno de agentes, CI, esqueleto y despliegue | Cerrar esta sesión, cuentas de alojamiento, prueba de Figma, tokens y diseño de los componentes UI |
| Del 14 al 20 | Paquete del sistema de diseño, API de la hoja y del «se busca», pantallas de la hoja | Diseño de la hoja, del «se busca» y del trato. Tickets de David. Revisión de PRs |
| Del 21 al 27 | Trato, reconfirmación, resultado, lista de conciertos y consulta sin cobertura | Diseño de lo que quede y de la tarjeta del «se busca» |
| Del 28 al 31 | Solo arreglos | Accesibilidad con teclado y lector de pantalla, ensayo y demo |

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
| 3 | Agrupar las hojas en una gira | Un ticket pequeño. La gira está en el modelo desde el principio por el ADR 0003; lo que se añade es el rótulo que agrupa en la lista | No |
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
| 2. El tablón por ciudad | Entra en su versión mínima: una lista por ciudad, sin buscador ni mapa. Cae si el martes 22 no se ha cumplido el hito «del «se busca» al trato» | Cada «se busca» sigue teniendo su página pública y su enlace |
| 3. Agrupar las hojas en una gira | Entra en su versión mínima: un rótulo en la lista de conciertos | La lista, sin agrupar |
| 4. El equipo guardado y reutilizable | Cae | Copiar una hoja anterior, que entra como un ticket pequeño |
| 5. Los avisos automáticos | Cambió en la pregunta 37. Entran los que salen de un hecho, por correo. Siguen fuera los que salen de una fecha | El estado se calcula al abrir y hay un mensaje con enlace para enviarlo a mano |
| El producto en inglés | No entra. Lo decidió David en la pregunta 34. Los textos sí van en un fichero por idioma desde el primer ticket de interfaz | Es candidato a la primera iteración después del 31 |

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

- **Qué hay que conseguir.** Es el criterio 7 de `03-solucion.md`: abrir la aplicación sin señal y seguir leyendo la hoja, la lista de carga y el trato que ya se habían abierto.
- **Cómo se hace.** Con un service worker: un programa que el navegador guarda y que, cuando no hay red, responde con las copias que guardó. Tiene que guardar dos cosas: la página y los datos.
- **Por qué es más delicado con Next.js.** En una aplicación que vive entera en el navegador, la página son siempre los mismos ficheros y se guardan todos de una vez. En Next.js cada dirección la produce el servidor, así que solo se puede guardar lo que se ha visitado, y hay que guardarlo con las reglas correctas.
- **Qué está comprobado.** La guía de Next.js dice que, sin service worker, recargar sin conexión falla, y remite a una librería de terceros, Serwist. Las versiones son compatibles según el registro.
- **Qué no está comprobado.** Que funcione con esta combinación exacta de versiones en cuatro casos: recargar sin señal una hoja ya abierta, pasar de la lista a una hoja y a su trato, abrir lo guardado después de un despliegue nuevo, y hacerlo en el navegador de un iPhone.

Qué se hace con esa duda:

- **Se prueba lo primero, no lo último.** Un ticket pequeño sobre el esqueleto desplegado comprueba los cuatro casos antes del viernes 11.
- **Si falla, no se descarta Next.js.** La consulta sin cobertura pasa a ser una sola página estática, guardada de antemano, que lee lo que el dispositivo tiene guardado y enseña la hoja, la lista de carga y el trato. No depende de guardar cada dirección visitada.
- **Volver a una aplicación sin Next.js queda como último recurso,** solo si esa página tampoco funciona. Fable lo había planteado como la primera salida y lo corrigió.

#### Lo que dio la prueba temprana

S5, #43, el 14 de diciembre. Serwist 9.6 sobre Next.js 16.5, con Turbopack y Cache Components. Las pantallas son las dos de ejemplo, la página pública y la pantalla con sesión, con un enlace de una a otra. Cada caso empieza con un navegador que nunca abrió la web, como quien abre el enlace de un correo.

**Dónde se probó.**

- **Sobre una compilación de producción en local,** con `next build` y `next start`, en Chromium con Playwright. Antes de cada lectura se corta la red y se vacía la caché propia del navegador. Sin vaciarla, el navegador sirve por su cuenta ficheros que el service worker ya no tiene, y el caso 3 parecía funcionar por suerte.
- **Con un control.** Sin red, una dirección que nunca se abrió falla, y una llamada a la API también. Si la prueba no cortara de verdad la red, el control pasaría.
- **Sobre lo desplegado, solo el punto de partida.** Sin service worker, recargar sin red falla, como dice la guía de Next.js.
- **Lo que falta sobre lo desplegado.** Un agente no puede desplegar. Los casos 1 y 2 quedan como pruebas de extremo a extremo, `e2e/tests/offline-reading.test.ts`, y corren sobre lo desplegado al fusionar la PR. El 3 necesita dos despliegues seguidos con el mismo navegador: lo comprueba David, con los pasos de abajo.

**Caso a caso.**

| Caso | Serwist tal cual | Con los dos ajustes |
|---|---|---|
| 1. Recargar sin señal una pantalla ya abierta | Falla si la pantalla solo se abrió una vez. La primera visita llega antes de que el service worker esté instalado y no se guarda. A partir de la segunda, funciona | Funciona, también tras la primera visita |
| 2. Pasar de una pantalla ya abierta a otra | Funciona entre pantallas abiertas con el service worker ya instalado, por el enlace y por la barra de direcciones. Falla hacia la pantalla de la primera visita | Funciona en los dos sentidos, por el enlace y por la barra de direcciones |
| 3. Abrir lo guardado después de un despliegue nuevo | Si no hubo señal desde el despliegue, funciona: sigue mandando el service worker anterior. Si la hubo y se abrió otra pantalla, el service worker nuevo borra los ficheros del despliegue anterior, y la pantalla guardada antes ya no se pinta | Funciona en los dos casos, también en una pestaña abierta desde antes del despliegue. Vale para las dos pantallas de ejemplo, no para el producto entero: ver los topes, en «Los dos ajustes» |
| 4. El navegador de un iPhone | Sin probar | Sin probar. Preparado para David, abajo |

Una pantalla que nunca se abrió, pero a la que lleva un enlace de una abierta, se pinta sin sus datos: Next.js la había pedido por adelantado, y la caché de datos no tiene nada suyo.

**Los dos ajustes.**

- **Guardar la primera visita.** Si una página se cargó sin pasar por el service worker, le pide que guarde la página y los ficheros que cargó. Está en `apps/web/src/shared/offline/OfflineReading.tsx`.
- **No guardar nada de antemano.** Serwist guarda de antemano todos los ficheros de cada despliegue y, al llegar el siguiente, borra los del anterior. Sin eso, cada fichero se guarda al usarse y se queda hasta que caduca o hasta que lo expulsa el tope, sea del despliegue que sea. Está en `apps/web/serwist.config.ts`.
- **Los topes de lo guardado.** Serwist guarda como mucho 64 ficheros de código, 32 de estilos y 32 páginas, y al pasarse expulsa los más antiguos. Con el producto entero y un despliegue en cada fusión, los ficheros de una hoja abierta antes acaban expulsados por los de los despliegues nuevos, y esa hoja ya no se pinta sin señal. Por eso el resultado del caso 3 vale para las dos pantallas de ejemplo, no para el producto entero. Lo decide O1 (#76).
- **Un coste de lo que trae Serwist: `cacheOnNavigation`, activo.** Tras cada paso de pantalla dentro de la web, vuelve a descargar la página entera en segundo plano, para guardarla. Es una petición más por paso y, en las pantallas que se generan en cada visita, una ejecución más en Vercel.

**Otros hallazgos.**

- **La integración de Serwist para Turbopack no sirve con Cache Components.** Sirve el service worker desde una ruta que exporta opciones que Cache Components rechaza, y sin ellas Next.js monta el service worker en cada petición. Se usa su modo configurador, que lo genera después de `next build`, en `public/sw.js`.
- **Lo guardado caduca a las 24 horas.** Es lo que trae Serwist para las páginas y los ficheros, y la caché de datos de la web guarda lo mismo. Una hoja abierta dos días antes del concierto, y no vuelta a abrir, no se leería sin señal. Sin comprobar con el reloj: leído de la configuración. Lo decide O1 (#76).
- **Solo se probó la red cortada en seco.** Con una red que conecta pero no contesta, como un sótano con una raya, la página guardada no aparece en 45 segundos: Serwist espera a la red sin límite antes de tirar de lo guardado. Medido en la revisión externa, en Chromium. Es un riesgo para O1 (#76), y la salida es un tiempo máximo de espera para las páginas, `networkTimeoutSeconds`, después del cual se tira de lo guardado.
- **Lo que responde la API no lo guarda el service worker.** Los datos viven solo en la caché de datos, como dice `docs/agents/web.md`. Serwist, por defecto, los guardaba también.
- **Sin comprobar en Vercel** que su compilación recoge el `public/sw.js` que se escribe después de `next build`, ni que el proyecto usa el script `build` del `package.json`. Si no, las pruebas de extremo a extremo fallan tras el despliegue.

**Lo que comprueba David: el caso 4, y el 3 sobre lo desplegado.** En el iPhone, con Safari, después de que se despliegue esta PR:

1. Borrar los datos de la web en Safari, para empezar como alguien que nunca la abrió.
2. Abrir la pantalla con sesión, `/ejemplo/con-sesion`, y esperar a «La API responde.».
3. Tocar «Ver la página pública».
4. Poner el modo avión y recargar. Tiene que verse «Estado de la API» y «La API responde.». Es el caso 1.
5. Tocar «Ver la pantalla con sesión». Tiene que verse lo mismo. Es el caso 2.
6. Quitar el modo avión. Tras el siguiente despliegue, abrir solo la página pública, poner el modo avión y escribir la dirección de la pantalla con sesión. Tiene que abrirse. Es el caso 3. Dos condiciones, o el resultado no prueba nada:
   - **El despliegue tiene que cambiar algo de la web.** Dos compilaciones del mismo código dan los mismos nombres de fichero, así que un despliegue que no la cambie no prueba nada.
   - **Se hace antes de 24 horas desde el paso 2.** Pasado ese tiempo, lo guardado ya ha caducado.

**La salida, si lo desplegado o el iPhone fallan.** Se queda Next.js. La consulta sin cobertura pasa a ser una sola página estática:

- **Se genera al compilar, sin datos, y es lo único que el service worker guarda de antemano,** con sus ficheros. Lo guardado de antemano se renueva entero al instalarse cada despliegue, con señal, así que no se queda a medias.
- **Cuando una dirección no se puede abrir sin red, el service worker responde con esa página,** en la dirección que se pidió.
- **La página lee la caché de datos guardada en el dispositivo** y enseña la hoja, la lista de carga y el trato de esa dirección, con la hora de la última actualización. Usa las mismas vistas que las pantallas con sesión.
- **No depende de haber guardado cada dirección visitada ni sus ficheros.** Lo que cuesta: una página más que construir y probar, y que sin señal se vea esa página y no la pantalla que se abrió.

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

- **Decisión abierta:** pagar o no esos 7 dólares.
- **Fecha tope:** el ensayo de la demo, el lunes 28, o antes de que use el producto alguien que no sea David. Está en el #137.
- **Sin comprobar:** si Render cobra el mes entero o el tiempo de uso, y cómo se cancela. Se comprueba antes del 28.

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

- **El modelo,** con tests unitarios puros.
- **Las vistas,** en Storybook y por propiedades: cada estado es una historia, sin simular la red.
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
| Web | La de la pantalla, como la usa una persona: se localiza por rol y nombre accesible, con la red simulada a nivel de HTTP. Vitest, Testing Library y MSW | Tests unitarios de `model/`: plazos, estados y validaciones |
| Servidor | La de la ruta HTTP contra un PostgreSQL de verdad. Las especificaciones ejecutables son de este tipo | Tests unitarios de las reglas del dominio |
| Sistema | Unas pocas pruebas de Playwright sobre lo desplegado, con el guion de la demo | |

- **No hay tests por capa por sistema.** Una capa tiene tests propios cuando la prueba de fuera no alcanza a cubrir sus combinaciones.
- **Storybook prueba piezas; la prueba de fuera adentro prueba recorridos.** Los componentes UI y las vistas tienen su historia por estado, con accesibilidad e interacción. La pantalla tiene su prueba de fuera.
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
| Los de `model/` en la web | Igual, de noche. Entra si cabe después del hito del martes 22; si no, queda como deuda | Se abre un ticket |

Cómo queda el orden:

| Momento | Qué corre, en orden |
|---|---|
| Mientras solo hay CI, hasta el sábado 12 | Por cada parte: formato, lint y tipos; unitarias; integración; mutantes de permisos si toca. Al final, las de extremo a extremo |
| Con despliegue continuo, en la PR | Lo mismo, sin las de extremo a extremo |
| Con despliegue continuo, al fusionar | Despliegue, y después las de extremo a extremo |
| De noche | Los mutantes del resto |

La primera fila dura poco: hasta el sábado 12 casi no habrá ni recorridos que probar de extremo a extremo ni módulo de permisos.

Medido en el #56, el 14 de diciembre: los 70 mutantes de los permisos tardan unos 50 segundos en local y 52 en la CI, y los 126 de todo el dominio, unos 90 en local. Corren contra las pruebas del dominio, las de ruta y las especificaciones, de uno en uno porque comparten la base de datos. De noche corren todos los del dominio, permisos incluidos, que cuestan segundos. Cómo funciona, en `docs/agents/guards.md`, «Los mutantes».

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
| Estilos | CSS con los tokens como propiedades personalizadas. Sin librería de estilos en tiempo de ejecución | Bloque 6 |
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
| Un miembro de una banda que comparte una pieza alquilada | Igual que quien organiza | Al firmar por su banda |

- **Sin contraseñas.** La sesión es una fila en PostgreSQL y una cookie que el navegador no deja leer a ningún script.
- **Cumple el criterio 3.3.8 de WCAG 2.2:** no hay nada que memorizar ni que copiar a mano. El enlace basta, y el código se puede pegar.
- **El teléfono sigue existiendo como dato del trato,** para el día del concierto. No se comprueba, y solo lo ven las dos partes. El de quien organiza es el de «A quién llamar» de la hoja, y quien alquila escribe su nombre y su teléfono al aceptar el trato: pregunta 170.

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
- **Lo que sí lleva el correo.** Al cerrar el trato, cada parte recibe un resumen de lo acordado: la pieza, la entrega y la recogida, el precio y quién paga. Es un justificante que queda fuera del producto. Es propuesta de Fable.
- **El trato guarda quién aceptó qué y cuándo.** Lo pide el ADR 0001: a quien cierra un trato hay que decirle que queda registrado.

### Desde dónde se envía el correo

Decidido en la pregunta 36: por SMTP, desde una cuenta de Gmail nueva. David: «exacto, nueva cuenta, Last Responsible Moment».

- **Decisión abierta:** comprar un dominio y enviar desde él.
- **Fecha tope:** antes de que use el producto alguien que no sea David, o cuando el nombre deje de ser provisional. Está en el #137.
- **Lo que le toca a David:** crear la cuenta, con la verificación en dos pasos y su contraseña de aplicación. Va en el mismo ticket que las cuentas de alojamiento, para el jueves 10.

El problema: sin un dominio propio, el servicio de correo previsto solo entrega a la dirección de su cuenta. Un trato necesita dos identidades distintas, así que eso no basta ni para la demo.

| Opción | Coste | Lo bueno | La pega |
|---|---|---|---|
| Enviar por SMTP desde una cuenta de Gmail creada solo para esto | Nada | Entrega a cualquier dirección desde el primer día. 500 correos al día | El remitente es una dirección de Gmail. Google no recomienda las contraseñas de aplicación. Puede acabar en la carpeta de correo no deseado |
| Comprar un dominio y enviar con Resend | Entre 6 y 12 dólares al año, según la terminación | El remitente es del producto. Es lo habitual | Cuesta dinero, y el nombre del producto es provisional |

- **Las dos opciones usan el mismo código.** El adaptador de correo habla SMTP, que es el estándar, y el proveedor se elige en la configuración. Resend también ofrece SMTP.
- **La cuenta de Gmail sería nueva y solo para esto.** Su contraseña de aplicación da acceso al buzón entero, así que no debe ser la cuenta personal de nadie. La crea David.
- **En los tests no se envía nada:** el adaptador de prueba guarda los mensajes. En local, el enlace sale por el registro.

#### El SMTP no sale del plan gratuito de Render

Comprobado el 13 de diciembre, al revisar la PR del despliegue (#125), en la documentación de Render: su plan gratuito bloquea la salida a los puertos 25, 465 y 587. Esta decisión y la de coste cero (pregunta 30) no caben juntas. «Las dos opciones usan el mismo código» deja de valer desde Render gratuito: SMTP no sale, ni a Gmail ni a Resend.

- **Decisión abierta:** cómo sale el correo desde producción. Pagar el primer plan de Render, que abre el 465 y el 587 y adelanta la decisión de pago del D23, o enviar por la API HTTPS de un proveedor, con un adaptador nuevo. Las opciones, sus pegas y la apuesta de Fable están en el D39, #145.
- **Fecha tope:** el viernes 18. El hito del martes 22 necesita que el correo salga, y si la opción elegida cambia el código, deja sitio a su ticket.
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
| Cambio de horario | A quien alquila | Quien organiza cambia un horario después de la reconfirmación. El trato vuelve a «Sin reconfirmar» y el correo pide reconfirmar la nueva hora (pregunta 176) |
| Trato cancelado | A la otra parte | Una de las dos cancela el trato. Entró con la pregunta 38 |

Los que salen de una fecha siguen fuera. Nadie los dispara: hace falta un programador de tareas, y la API gratuita se duerme.

| Aviso | El sustituto |
|---|---|
| El día del concierto | La hoja y el trato se leen en el móvil, también sin cobertura |
| El día después, para marcar el resultado | La lista de conciertos enseña lo que queda por marcar |
| La fecha límite ha vencido, o nadie ha reconfirmado | El estado se calcula al abrir, con la fecha del momento, y la pantalla dice que entra el plan B. Y hay un mensaje con enlace para enviarlo a mano |

- **Lo que cuesta.** No es un ticket aparte: cada aviso va dentro del ticket del paso que lo dispara, que crece un poco. Los textos los revisa David con el resto de la voz. Estimación de Fable.
- **Decisión abierta:** los avisos por fecha. **Fecha tope:** antes de que haya un trato con alguien que no sea David, porque sin recordatorio la reconfirmación depende de que alguien se acuerde. El camino está visto: una llamada programada una vez al día, uno o dos tickets. Está en el #137.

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
- **Quien organiza puede retirar su elección y elegir otra respuesta** hasta que el trato se cierre. El enlace que recibió el primero deja de valer. Pasada la fecha límite ya no elige. Toca el #72.
- **Un «se busca» publicado se cambia según tenga respuestas.** Sin ellas, todo. Con ellas, solo la fecha límite y el plan B. Y quien organiza puede cerrarlo sin elegir a nadie mientras no haya trato cerrado. Toca el #65.
- **Quien organiza puede corregir un horario también el día del concierto.** Quien alquila recibe el correo. Toca el #74.
- **Un «se busca» cerrado o vencido deja de ser público.** Su página ya no se ve, y solo lo sigue viendo quien organiza. Toca el #67 y el #71.
- **Quien tiene el enlace de la hoja** describe el equipo, dice quién pone cada pieza y dice «nos vale» o «traemos lo nuestro», de cualquier banda. Ve las respuestas, pero no elige. No cambia los datos del concierto.

Decisiones abiertas. Las que hay que resolver antes de que use el producto alguien que no sea David están además en el #137, que es la lista única de todas las del proyecto:

| Decisión | Qué vale hoy | Fecha tope |
|---|---|---|
| El firmante por banda en una pieza alquilada compartida, que pide el ADR 0001 | Por el cartel firma solo quien organiza, y sobre él recae el resultado. Añadirlo después es una tabla junto al trato, un quién nuevo en la matriz y un ticket, sin cambiar ninguna fila | Antes de enseñar la reputación, o del primer trato real en el que comparta la pieza una banda que no es la de quien organiza |
| Que quien responde pueda cambiar o retirar su respuesta, con un enlace secreto | No puede. Una errata se arregla respondiendo otra vez | Sin fecha: depende de lo que enseñe el uso |
| **Brecha conocida:** el enlace de una hoja no se puede cambiar. Si sale del cartel, porque alguien lo reenvía o lo conserva quien dejó una banda, un desconocido lee la persona de contacto, los nombres declarados y el precio de cada respuesta, y puede editar las piezas, quién pone cada una y los «nos vale» de cualquier banda | No hay forma de cerrarle la puerta: la hoja queda abierta hasta el final. Se acepta mientras el único usuario sea David. El arreglo previsto es una acción «cambiar el enlace», solo de quien organiza: cinco filas en la matriz y un ticket pequeño | Antes de que use el producto un cartel que no sea el de David. Bloquea el lanzamiento a desconocidos |
| Que quien organiza no pueda alquilar al cartel una pieza suya | Puede responder a su propio «se busca» como cualquiera. El servidor identifica correos, no personas, y responder no exige identificarse: una regla aquí se saltaría con otro correo. Lo frena que el cartel ve la respuesta y que se paga en mano, delante de las bandas | Cuando haya usuarios autenticados en la plataforma, carteles que no se conocen o pagos dentro del producto |
| Que quien tiene el enlace solo toque lo de su banda | Toca lo de cualquiera, y queda el nombre que declara | Cuando haya usuarios vinculados a una banda |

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

### La defensa sin agente, en concreto

Ya estaba confirmada con la condición del servidor. Fable fija aquí la forma, como provisional. Las fechas se ponen en el bloque 8.

- **Son cuatro, una por pieza:** los permisos, las migraciones, la página pública y los eventos.
- **Cada una dura en torno a una hora y tiene tres partes.** David explica la pieza. Cambia una regla en vivo, del fichero de datos al código. Y encuentra un fallo que Fable ha plantado en una rama.
- **El resultado se apunta** en el mismo registro de la carpeta de especificaciones.
- **No bloquea la demo.** Cada una es un ticket de David con fecha.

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
| 10 | Aviso | «Sin cobertura», «guardado», un error, la espera mientras despierta la API | Información, tensión y error |
| 11 | Dato con su rótulo | La hora, la dirección y el teléfono, en grande, en la vista del día y en el trato | |
| 12 | Barra de página | La cabecera con volver y, abajo, las acciones al alcance del pulgar | Con una acción y con dos |

- **Son doce.** Se diseñan en las sesiones de diseño 1, 2 y 3 (#20, #26 y #27), que dejan sus fichas en la foto del contrato antes de que nadie implemente. Diseñar por adelantado no rompe la regla de no construir lo que no se necesita: diseñarlo no es implementarlo.
- **La etiqueta de estado recibe la palabra y la forma desde fuera.** Qué palabra corresponde a cada estado de un trato lo decide el recorrido, no el componente UI.

#### El ciclo de un componente UI

Decidido en la pregunta 52 y corregido en la 146 (15 de diciembre): un componente UI no llega a `packages/ui` hasta que lo usa una segunda pantalla. Mientras solo lo usa una, vive en `apps/web/src/features/<recorrido>/ui/`. El ciclo completo, con sus pruebas, está en [`docs/agents/testing/web/ui-component-unit-tests.md`](../agents/testing/web/ui-component-unit-tests.md). En corto, con un commit atómico por paso y las comprobaciones en verde en cada uno:

1. **Primera pantalla.** Se diseña y su ficha queda en la foto del contrato. Se implementa dentro de la vista, con la prueba de pantalla primero. Con la prueba en verde, al reordenar, se extrae a `ui/` de su recorrido y la misma prueba vuelve a pasar. No se toca `packages/ui`.
2. **Segunda pantalla.**
   - **Ya está en `packages/ui`:** se usa desde el paquete. Si necesita ampliarse, se copia dentro de `ui/` del recorrido nuevo y se amplía hasta que su prueba de pantalla pase; después la variante se lleva al paquete.
   - **Vive en `ui/` de otro recorrido (caso 2a):** nunca se importa desde fuera de ese recorrido, tampoco por su índice. Se copia al `ui/` del recorrido nuevo y se usa ahí, con el ciclo de la prueba de pantalla, hasta verde. Se amplía en la copia si hace falta. Después se hace el DRY en `packages/ui`: una sola versión sube al paquete con sus pruebas unitarias y sus historias, los dos recorridos la importan del paquete, se borran las dos copias y pasan todas las pruebas.
3. **Las pruebas unitarias y las historias se escriben al llegar a `packages/ui`,** no antes. En `ui/` lo cubre la prueba de pantalla.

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

- **«Móvil primero» es una forma de trabajar, no un límite.** Se diseña y se construye empezando por el móvil. No significa que el producto solo salga en móvil.
- **En el MVP, el producto se defiende en tres anchos:** móvil, tablet y escritorio.
- **Lo que no había.** Ningún ticket, ningún criterio y ningún token hablaban de una pantalla ancha. La ficha del texto lo tenía apuntado como hueco: no define el ancho de la columna en una pantalla ancha. Las tres primeras sesiones de diseño dibujaron a 390 px y a 320 px.
- **Lo que cambia.** Cada sesión de diseño de pantallas (#33, #41, #57 y #60) dibuja cada pantalla en los tres anchos, y cada ticket de pantalla la construye en los tres. La pasada de accesibilidad (#86) los recorre. Los tickets con pantalla que no citan foto (#64, #74, #75, #78 y #84) llevan el criterio desde la pregunta 145.
- **Los componentes UI no cambian por ahora:** ocupan el ancho de la columna donde se ponen. Si un ancho pide algo que un componente no tiene, sale en la sesión que lo encuentre.
- **Una sola columna en los tres anchos.** Aceptado «de momento» en la pregunta 139, el mismo día.
- **En móvil y en tablet la columna ocupa todo el ancho,** con el margen de página, y la barra de abajo se queda fija. En tablet la columna no tiene tope: confirmado por David en la pregunta 140.
- **El escritorio empieza en 1024 px.** Desde ahí la columna mide 576 px fijos, que son 36 rem, y va centrada. Los dos valores son de Fable, aceptados en la pregunta 140.
- **En escritorio no hay barra de abajo.** El botón va debajo del formulario, alineado a la izquierda, y mide lo que su texto más su relleno.
- **Los anchos de muestra son 390, 768 y 1280 px,** «de momento».
- **En escritorio, las dos acciones de una barra van juntas bajo el formulario,** a la izquierda y la principal primero. Decidido el 15 de diciembre, sobre la lámina 4 del #33.
- **Ninguna pantalla cambia de estructura en escritorio.** La hoja lleva «Decir qué nos vale» al final de la lista, y a su lado «Añadir una pieza». Aprobado el 15 de diciembre, con las láminas del #33.
- **Es una heurística para avanzar, no una regla.** Lo dijo David el 17 de diciembre, en la pregunta 167: se hacen las excepciones que mejoran la experiencia y salen baratas. La primera: en escritorio, si la pantalla es larga y la acción depende de un aviso de arriba, la acción va junto a ese aviso.
- **Lo que cuesta, sin medir.** Las cuatro sesiones de diseño de pantallas crecen, y la semana del 14 ya era la más cargada para David. Es estimación de Fable: no se ha vuelto a medir el alcance.

### La cabecera y la marca

Salió en la sesión de diseño 4 (#33), el 15 de diciembre. David, al ver las pantallas: al producto le falta identidad; arriba solo hay un título, y no se sabe qué producto es ni quién habla. Es la pregunta 143.

- **Se parte en dos.** La cabecera es estructura: va en todas las pantallas y en los tres anchos, y añadirla después de la foto obligaría a redibujarlas. Se dibuja ahora, dentro del #33. El símbolo, el logotipo y el nombre definitivo son la decisión D41, con su ticket, y no bloquean el MVP.
- **No se diseña ni el símbolo ni el logotipo, pero las pantallas se diseñan contando con ellos.** La marca tendrá dos partes: un símbolo cuadrado a la izquierda, que tiene que aguantar solo como icono de pestaña y como pantalla de arranque, y el nombre a la derecha. Las pantallas llevan su hueco, y cada parte se puede usar sin la otra.
- **El nombre se escribe en la familia de la voz de las ciudades, en su peso 500,** para que no se confunda con un nombre de ciudad, que va en el 700. David propone además redondear los bordes de las letras, para que hablen el idioma de los pictogramas: eso es dibujo del logotipo, y es de D41. `04-direccion-visual.md` reservaba esa voz a la lista de una gira y a la tarjeta del «se busca»: se corrigió el 15 de diciembre.
- **El nombre provisional es «bookliner».** Lo propuso David. Sustituye a «backline» en lo que lee el usuario. El repositorio, el dominio y los documentos siguen llamándose backline hasta D41: renombrarlos por un nombre provisional es trabajo que se repetiría.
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
| Las capturas | Una imagen por estado, en cada tema |
| Los pictogramas | En SVG |

- **No depende de la herramienta.** Es lo que permite cambiar de herramienta de diseño, o migrar a Figma, sin tocar el código.
- **Aprobarla es fusionar su PR.** Esa PR solo toca la carpeta de diseño. Es un ticket de David, y bloquea el ticket de interfaz que la necesita: sin prototipo no hay código.
- **Un agente no puede cambiarla.** Tiene la misma protección que las especificaciones.
- **Cada historia de Storybook tiene su estado en la ficha.** Una comprobación compara las dos listas por nombre y falla si una historia no está en la ficha. Los estados de la ficha que aún no tienen historia los lista sin fallar. El detalle es del bloque 7.
- **La comparación visual la hace David,** en la PR de interfaz, con la captura de la historia junto a la de la foto. No se automatiza: la herramienta de diseño y el navegador no pintan igual, píxel a píxel.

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
- **PostgreSQL:** una sola instancia en Docker, con una base de datos por copia de trabajo.
- **La nube, probada el 13 de diciembre** (D6, #40), con el #128 y su PR #155. Detrás hay una regla de David: «todos los tickets que no necesiten de mi toma de decisiones activamente deberían ser susceptibles de hacerse en la nube». Todo ticket de agente puede correr en la nube en cuanto su entorno esté preparado, con un guion de preparación de claude.ai/code (#156, pregunta 130), salvo los «Entorno:» y los «Esqueleto:». Esos corren siempre en la máquina de David: necesitan `BACKLINE_GUARDS=1`, que el lanzador da a una sola sesión, y en la nube solo cabe como variable del entorno, que se lo daría a todas y abriría las rutas protegidas a cualquier ticket. Hasta que el entorno esté preparado, todos corren en la máquina de David. El lanzador no puede abrir una sesión en la nube: `claude --cloud` exige una terminal en la que escribe una persona. La abre David con la orden que le prepara la sesión de primer plano, y la ejecución no queda en el registro. Qué tenía la sesión de la prueba, en el comentario del 13 de diciembre del #40. Sin probar: la herramienta de diseño conectada y cómo escribirse con otra sesión. **Un ticket atascado en la nube** recibe el comentario y `agent-stuck`, pero su tarjeta no pasa a Bloqueado: probado el 14 de diciembre, la nube solo alcanza las rutas REST del repositorio y el tablero es de la cuenta de David. Moverla pedía un workflow con un token con permiso sobre todos sus proyectos, y David eligió no tenerlo (#156).
- **Los puntos de choque** entre tickets paralelos son las migraciones y el contrato OpenAPI. Solo un ticket con migración está en marcha a la vez, y eso se escribe como bloqueo.
- **Cuando un agente se atasca,** comenta en el ticket qué intentó y le pone la etiqueta `agent-stuck`, que separa lo devuelto de lo que David ya tenía en su agenda (pregunta 86). El hook de «al terminar» lo pasa además a la columna Bloqueado del tablero de tickets (pregunta 89).

Con qué modelo, para empezar. David pidió el ajuste más barato que no pierda calidad, así que esto es un punto de partida que el registro corrige:

| Trabajo | Modelo de partida | Esfuerzo |
|---|---|---|
| Sesiones de primer plano con David: diseño, especificaciones y los tres primeros tickets del entorno | Fable 5.2 | Alto |
| Tickets de la puerta de riesgo: permisos, identidad, migraciones y página pública | Fable 5.2 | Alto |
| El resto de tickets marcados «el más capaz»: entorno, despliegue y consulta sin cobertura | Opus 5.5 | Alto |
| Tickets marcados «el intermedio»: recorridos, con los componentes UI que nacen en ellos | Sonnet 5.5 | Medio |
| Textos, documentación y tareas menores | Haiku 5.5 | Medio |

- **De dónde sale.** De la guía de modelos que acompaña a Claude Code, con fecha de 3 de noviembre de 2026: en Fable 5.2 recomienda empezar en esfuerzo alto y subir solo donde se mida una mejora, y en Sonnet 5.5, empezar en medio para programar con agentes. Qué modelo rinde mejor en cada tipo de ticket de este proyecto no está medido: lo dirá el registro.
- **Cuánto gasta cada uno.** Por precio de la API, Fable 5.2 cuesta el doble que Opus 5.5 y cuatro veces lo que Sonnet 5.5. Sin comprobar cómo pesa cada modelo en los límites de la suscripción de David.
- **La regla para bajar:** si un tipo de ticket sale verde a la primera varias veces seguidas, baja un escalón. Si vuelve a David, sube.

### El registro de ejecuciones

Cada ejecución deja un fichero con: el ticket, el modelo, lo que duró, el coste que informa la herramienta, cuántas veces la frenó un hook, si la CI salió verde a la primera y cuántas vueltas de revisión pidió David.

Tres números se miran cada semana:

1. Cuántas PR salen verdes a la primera.
2. Cuántos tickets vuelven a David.
3. Cuánto cuesta un ticket de cada tipo.

Con ellos se decide si un tipo de ticket baja de modelo, y si una guía falta o sobra.

### La deuda: lo que no entra

| No entra | Qué se pierde | Cuándo se revisa |
|---|---|---|
| Mutantes en el modelo de la web | Saber si sus pruebas detectan un cambio | Entra si cabe después del martes 22 |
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
- **Los identificadores de abajo son los del plan.** El número de issue de cada uno está en «Dónde está cada ticket».
- **Los hitos son milestones de GitHub,** con su fecha.

### La doble vía, por semanas

| Semana | Primer plano: David y Fable | Fondo: agentes | Hito |
|---|---|---|---|
| Del martes 8 al domingo 13 | Evaluar Penpot. Los tres primeros tickets del entorno. Las tres sesiones de diseño de los componentes UI. Las cuentas. La matriz de permisos. El diseño de la identidad y de la hoja | En cuanto se fusiona el primer ticket: los esqueletos de la API, la web y el paquete de componentes UI. Después, el resto del entorno, el despliegue y la prueba de la consulta sin cobertura | Entorno listo el jueves 10. Esqueleto desplegado el sábado 12 |
| Del lunes 14 al domingo 20 | El diseño del «se busca», del trato y del resto. Las especificaciones de la página pública, las migraciones y los eventos. La defensa de los permisos | La identidad y los permisos. La hoja entera. El «se busca», su página pública y la respuesta. La lista de conciertos | La hoja cabe el jueves 17 |
| Del lunes 21 al domingo 27, con el 24 y el 25 libres | Las defensas de la página pública y de las migraciones. Las decisiones del martes 22. La revisión manual de accesibilidad. La prueba en dos móviles | El trato entero. El tablón. La consulta sin cobertura. El concierto de ejemplo y el guion de la demo. Los eventos. Las pasadas de accesibilidad y de peso | Del «se busca» al trato el martes 22. Núcleo completo el domingo 27 |
| Del lunes 28 al jueves 31 | El ensayo de la demo. La decisión sobre el plan de pago de la API. La defensa de los eventos | Solo arreglos | Congelación el lunes 28. Demo el jueves 31 |

En todo momento hay trabajo de fondo que no depende del primer plano, salvo la mañana del martes 8, hasta que se fusione el primer ticket del entorno.

### Los tickets de agente

Son 43. «PP» quiere decir que se hace en primer plano. «∥» quiere decir que puede ir en paralelo con los de su grupo.

El entorno:

| Id | Ticket | Qué entrega | Bloqueado por |
|---|---|---|---|
| E1 | Estructura del monorepo y contexto para agentes. PP | Las carpetas de las dos aplicaciones y del paquete, `AGENTS.md` completo, las guías y un comando por parte para arrancar, comprobar y probar | Nada |
| E2 | Hooks y reglas de rama. PP | Las cuatro capas locales funcionando, y `main` sin push directo en GitHub | E1, D1 |
| E3 | CI mínima con sus guardas. PP | Cada PR pasa formato, lint, tipos y pruebas de la parte que toca, y se rechaza si toca una carpeta protegida. `main` no admite una PR con la CI en rojo. Al fusionarse, marca en el ticket los criterios que la PR cumple | E1 |
| E4 | Lanzador de agentes y registro de ejecuciones | Un comando que, dado un ticket, crea la copia de trabajo y la rama, lanza el agente y apunta la ejecución | E2 |
| E5 | Ejecutor de especificaciones y su protección | Una tabla de ejemplo se ejecuta como pruebas. La CI exige el commit de David en una PR de especificación | E3, S1 |
| E6 | Storybook con pruebas de interacción y de accesibilidad | Una historia de ejemplo pasa sus pruebas en la CI, y una comprobación compara por nombre las historias con los estados de la ficha: falla si una historia no tiene su estado en la ficha y lista, sin fallar, los estados de la ficha que aún no tienen historia | E3, S3 |
| E7 | Textos fuera de los componentes | Los textos viven en un fichero por idioma, y el lint rechaza un texto escrito dentro de un componente | S2 |
| E8 | Guardas de arquitectura y de vocabulario | La CI rechaza una importación entre capas que no toca, un fichero `utils`, una prueba que no localiza por rol y un sinónimo prohibido del glosario | S1, S2, D7 |
| E9 | Mutantes: los permisos en la PR, el dominio de noche | Una PR que toca los permisos pasa sus mutantes. Una pasada nocturna abre un ticket si sobrevive uno nuevo | I3 |
| E10 | Guardas de las pruebas del servidor | La CI rechaza una prueba del servidor que se salta sus convenciones, clasifica cada migración y comprueba su vuelta atrás, y etiqueta la PR que cambia el contrato | S1, E5 |
| E11 | Guardas de las pruebas de la web | La CI rechaza una prueba de la web que se salta una regla de su guía que un programa puede ver | E8 |
| E12 | Guarda de solo tokens en el CSS | La CI rechaza un color, un espacio o un tamaño escrito a mano en el CSS de la web y del paquete de componentes UI | E8 |
| E13 | El registro de una ejecución se escribe de una sola vez | Nadie lee el registro de una ejecución a medio escribir: ni el lanzador, ni el resumen, ni sus pruebas | E4 |
| E17 | El papel `ui/` de un recorrido en la regla de importación | Una vista importa el `ui/` de su recorrido, y `ui/` importa solo componentes de `packages/ui` y otros ficheros de su `ui/` | E8 |
| E18 | Frenar las abstracciones adelantadas en el paquete de componentes UI | La CI rechaza un componente del paquete que usa un solo recorrido, un estado que ninguna prueba de pantalla recorre y una historia sin pantalla que la use | E6, E8 |
| E19 | La revisión externa antes de que la PR llegue a David | El lanzador pasa la revisión externa a cada PR de agente en verde, reanuda al agente para arreglar lo que hay que arreglar, y el resumen semanal cuenta los hallazgos. Pregunta 156 | E4 |
| E20 | La prueba de leer sin señal falla a veces tras desplegar | Se sabe por qué falla `offline-reading.test.ts`, la causa está arreglada y la prueba pasa 30 veces seguidas contra producción. Pregunta 161 | Nada |
| E21 | Los errores de la web y de la API, en Sentry | Un error en producción llega a Sentry con su versión y sin datos personales. Antes, David crea la cuenta y pone los DSN. Después de la demo. Pregunta 161 | Nada |
| E22 | Las trazas con OpenTelemetry | David decide a dónde van las trazas, y una petición se ve entera, de la web a la base de datos. Después de la demo. Pregunta 161 | E21 |

El esqueleto desplegado:

| Id | Ticket | Qué entrega | Bloqueado por |
|---|---|---|---|
| S1 | Esqueleto de la API. ∥ | Una ruta que lee de PostgreSQL, con las tres zonas, la primera migración con su vuelta atrás, su prueba de integración y el contrato guardado | E1 |
| S2 | Esqueleto de la web | Una página pública y una pantalla con sesión de ejemplo que leen de la API a través del dominio de la web, con los tipos generados del contrato | S1 |
| S3 | Paquete de componentes UI y tokens, vacío y conectado. ∥ | Un token de ejemplo llega del fichero de tokens a una propiedad de CSS que la web usa, en los dos temas | E1 |
| S4 | Despliegue continuo con prueba de humo | Al fusionar, la CI despliega la web y la API, y una prueba comprueba lo desplegado | S2, E3, D4 |
| S5 | Prueba temprana de la consulta sin cobertura | Los cuatro casos probados sobre lo desplegado, con el resultado escrito: recargar, navegar, tras un despliegue y en un iPhone | S4 |

Los doce tickets de componentes UI del sistema de diseño (B1 a B12: #39 y #44 a #54) se cerraron el 8 de diciembre. Un componente UI nace en la pantalla que lo usa y vive en el `ui/` de su recorrido hasta que lo usa una segunda pantalla, y entonces sube al paquete (preguntas 52 y 146).

La identidad y los permisos:

| Id | Ticket | Qué entrega | Bloqueado por |
|---|---|---|---|
| I1 | Identificarse por correo, en el servidor | Pedir el código, comprobarlo, abrir sesión y cerrarla. El correo sale por un adaptador, y en las pruebas no se envía nada | S1 |
| I2 | Identificarse por correo, en la pantalla | Una persona escribe su correo, recibe el enlace y el código y entra | I1, E7, D10 |
| I3 | Los permisos según la matriz | Construye la puerta que fija la matriz: la función que decide un permiso y la ruta de cada acción. La matriz la conecta D36 | I1, E5, D9 |

La hoja del concierto:

| Id | Ticket | Qué entrega | Bloqueado por |
|---|---|---|---|
| H1 | Crear una hoja y abrirla por su enlace | Quien organiza crea la hoja con el día, la sala, la dirección, el contacto, los horarios y las bandas. Cualquiera con el enlace la abre | I2, I3, D7, D10 |
| H2 | Las piezas de la hoja | Se añaden piezas con sus especificaciones y quién pone cada una. Cada pieza enseña su estado | H1 |
| H3 | «Nos vale» o «traemos lo nuestro» | Alguien de una banda dice quién es y decide, pieza a pieza, sin identificarse | H2 |
| H4 | La lista de carga y la vista del día | Cada banda ve qué carga. El día del concierto se ve qué se carga, adónde se va, a qué hora y a quién se llama | H3 |
| H5 | Copiar una hoja anterior. ∥ | Una hoja nueva parte de las bandas y las piezas de otra | H2 |

El «se busca»:

| Id | Ticket | Qué entrega | Bloqueado por |
|---|---|---|---|
| Q1 | Publicar un «se busca» | Sale de una pieza sin cubrir, con su fecha límite y su plan B, que son obligatorios | H2, D12 |
| Q2 | La página pública y su tarjeta | Se lee sin sesión, enseña la tarjeta al compartir el enlace y construye la puerta que fija la especificación de lo que es público. La conecta D37 | Q1, D11 |
| Q3 | Responder sin identificarse | Alguien responde con su pieza, su precio y un correo. Quien organiza recibe el aviso | Q2 |
| Q4 | El tablón de una ciudad. ∥ | Una lista pública de los «se busca» abiertos de una ciudad. Cae si el martes 22 no se ha cumplido su hito | Q2, D42 |

El trato:

| Id | Ticket | Qué entrega | Bloqueado por |
|---|---|---|---|
| T1 | Elegir una respuesta y cerrar el trato | Quien organiza elige. A quien respondió le llega el trato, lo abre, queda identificado y lo cierra. Las dos partes reciben el resumen | Q3, D13 |
| T2 | La página del trato | Las dos partes ven la pieza, la entrega, la recogida, el precio, quién paga, qué bandas la usan y el estado | T1 |
| T3 | Reconfirmar con los horarios definitivos | Quien organiza fija los horarios y quien alquila reconfirma con un toque. Si no lo hace a tiempo, el trato queda cancelado y entra el plan B | T2 |
| T4 | Cancelar un trato | Cualquiera de las dos partes lo cancela. La otra recibe el aviso, entra el plan B y la pieza admite otro «se busca» | T3 |
| T5 | Marcar el resultado | Después del concierto, cada parte dice si la otra cumplió. El trato enseña el aval | T2 |
| T6 | El mensaje para enviar a mano | Cada paso que no tiene aviso automático genera un texto con su enlace, listo para compartir | T4 |

Lo demás:

| Id | Ticket | Qué entrega | Bloqueado por |
|---|---|---|---|
| L1 | La lista de tus conciertos, con su gira. ∥ | Quien organiza ve sus conciertos con lo cubierto y lo abierto en cada uno, agrupados por gira | Q1, D42 |
| O1 | Leer sin cobertura lo ya abierto | Sin señal se leen la hoja, la lista de carga y el trato, con la hora de la última actualización | S5, H4, T2, D16 |
| O2 | No perder lo escrito sin cobertura | Un formulario a medias sobrevive a un corte, y la pantalla dice que hace falta cobertura para guardar | O1 |
| X1 | El concierto de ejemplo y el guion de la demo | Los datos de la demo se cargan con un comando, con bandas, sala y personas inventadas. El guion corre como prueba de extremo a extremo | T3, T5 |
| V1 | La tabla de eventos y sus tres consultas | Las tres consultas construyen la puerta que fija su especificación. La conecta D38 | T5, D17 |
| A1 | Accesibilidad automática en los recorridos | La comprobación automática no da errores en ningún paso del guion | X1 |
| A2 | Peso, 320 px y texto al 200 %. ∥ | Las páginas públicas quedan bajo el tope de peso, y todo se usa a 320 px de ancho y con el texto al doble | X1 |

### Los tickets de David

Llevan la etiqueta `ready-for-human`. La fecha es la de terminarlos.

| Id | Ticket | Fecha |
|---|---|---|
| D1 | Hacer público el repositorio | Martes 8 |
| D2 | Evaluar Penpot, con Fable | Martes 8 |
| D3 | Sesión de diseño 1: los tokens, el botón y el enlace. Aprobar su foto | Miércoles 9 |
| D4 | Crear las cuentas de Vercel, Render, Neon y Gmail, y poner en Render las variables de la API. Los secretos de la CI pasan al #38, porque sus nombres dependen de cómo despliegue (11 de diciembre) | Jueves 10 |
| D5 | Sesión de diseño 2: la etiqueta de estado, la fila, el dato y el aviso. Aprobar sus fotos | Jueves 10 |
| D6 | Agentes: probar una sesión en la nube con un ticket de agente | Jueves 10 |
| D7 | Revisar la tabla de nombres en inglés del glosario | Viernes 11 |
| D8 | Sesión de diseño 3: los formularios, la barra de página y los pictogramas. Aprobar sus fotos | Viernes 11 |
| D9 | La matriz de permisos: la sesión con Fable, la revisión y el cambio a mano | Sábado 12 |
| D10 | El diseño de la identidad y de la hoja. Aprobar sus fotos | Domingo 13 |
| D11 | La especificación de lo que enseña la página pública | Lunes 14 |
| D12 | El diseño del «se busca», la respuesta y la tarjeta. Aprobar sus fotos | Martes 15 |
| D13 | El diseño del trato. Aprobar sus fotos | Miércoles 16 |
| D14 | La especificación de las migraciones con datos | Con la primera que mueva datos |
| D15 | Defensa sin agente: los permisos | Jueves 17 |
| D16 | El diseño de la consulta sin cobertura. Aprobar sus fotos. El tablón y la lista de conciertos pasaron a D42 en la pregunta 156 | Viernes 18 |
| D17 | La especificación de las tres consultas de eventos | Sábado 19 |
| D18 | Defensa sin agente: la página pública | Lunes 21 |
| D19 | Decidir si cae el tablón y si entran los mutantes de la web | Martes 22 |
| D20 | Defensa sin agente: las migraciones | Miércoles 23 |
| D21 | Revisión manual de accesibilidad, con teclado y con lector de pantalla | Sábado 26 |
| D22 | Probar la consulta sin cobertura en dos móviles | Domingo 27 |
| D23 | El ensayo de la demo, y decidir si se paga el plan de la API | Lunes 28 |
| D24 | Defensa sin agente: los eventos | Martes 29 |
| D25 | Revisar el registro de ejecuciones | Domingos 13, 20 y 27 |
| D36 | Conectar el ejecutor de la matriz de permisos | Jueves 17, antes de D15 |
| D37 | Conectar el ejecutor de la página pública | Lunes 21, antes de D18 |
| D38 | Conectar el ejecutor de las consultas de eventos | Martes 29, antes de D24 |
| D39 | Decidir cómo sale el correo desde producción, y poner `WEB_URL` y `EMAIL_FROM` en Render | Viernes 18 |

Las decisiones abiertas que no tienen fecha en diciembre van también como tickets de David, cada una con su fecha tope escrita:

| Id | Decisión | Fecha tope |
|---|---|---|
| D26 | El producto en inglés | Es la primera iteración después del 31 |
| D27 | Un dominio propio para el correo y para la web | Antes de que lo use otra persona, o cuando el nombre deje de ser provisional |
| D28 | Los avisos por fecha | Antes del primer trato con otra persona |
| D29 | Las pruebas de extremo a extremo antes de fusionar | Antes de que lo use otra persona |
| D30 | Las condiciones de uso y la política de datos | Antes de que lo use otra persona |
| D31 | La licencia del repositorio | Sin fecha |
| D32 | La forma del cuerpo de un error de la API | Decidida el 9 de diciembre, en la pregunta 77 |
| D33 | Detectar los cambios de contrato que rompen | Antes de que lo use otra persona |
| D34 | El tablero kanban de los tickets y los avisos de un ticket devuelto por un agente | Decidida el 10 de diciembre, en la pregunta 89. El aviso sigue abierto hasta que se lancen agentes de fondo en serie con el lanzador |
| D35 | Que el tablero ordene solo los tickets por fecha | Antes de lanzar agentes de fondo en serie con el lanzador |
| D40 | Cómo se mide el uso de la interfaz, y con qué herramienta | Antes de que lo use otra persona |
| D41 | El nombre y la marca: el nombre definitivo, el símbolo, el logotipo y su color. Hoy el nombre provisional es «bookliner» y las pantallas llevan el hueco de la marca | Antes de hacerlo público |
| D42 | El diseño del tablón, si no ha caído, y de la lista de conciertos con su gira. Aprobar sus fotos. Sale de D16 en la pregunta 156 | Miércoles 23 |

Además de sus tickets, David revisa y fusiona cada PR de agente. No es un ticket: es continuo.

### Dónde está cada ticket

La especificación del MVP es el issue #5. Todos los tickets son subissues suyos.

| Grupo | Identificador del plan y número de issue |
|---|---|
| Entorno | E1 #6, E2 #18, E3 #19, E4 #23, E5 #24, E6 #25, E7 #30, E8 #31, E9 #56, E10 #94, E11 #139, E12 #140, E13 #142, E14 #146, E15 #149, E16 #152, E17 #186, E18 #187, E19 #192, E20 #199, E21 #200, E22 #201 |
| Esqueleto | S1 #21, S2 #28, S3 #22, S4 #38, S5 #43, S6 #148 |
| Componentes UI | Sin tickets: se cerraron el 8 de diciembre. B1 #44, B2 #45, B3 #39, B4 #46, B5 #47, B6 #48, B7 #49, B8 #50, B9 #51, B10 #52, B11 #53, B12 #54 |
| Identidad y permisos | I1 #29, I2 #59, I3 #55 |
| Hoja | H1 #61, H2 #62, H3 #63, H4 #66, H5 #64 |
| «Se busca» | Q1 #65, Q2 #67, Q3 #70, Q4 #71 |
| Trato | T1 #72, T2 #73, T3 #74, T4 #78, T5 #75, T6 #84 |
| Lo demás | L1 #68, O1 #76, O2 #79, X1 #80, V1 #81, A1 #85, A2 #86 |
| De David | D1 #7, D2 #8, D3 #20, D4 #9, D5 #26, D6 #40, D7 #10, D8 #27, D9 #32, D10 #33, D11 #34, D12 #41, D13 #57, D14 #35, D15 #58, D16 #60, D17 #36, D18 #69, D19 #11, D20 #42, D21 #82, D22 #77, D23 #87, D24 #83, D25 #37, D26 #12, D27 #13, D28 #14, D29 #15, D30 #16, D31 #17, D32 #95, D33 #96, D34 #99, D35 #102, D36 #116, D37 #117, D38 #118, D39 #145, D40 #151, D42 #193 |

Lo primero, el martes 8:

1. David hace público el repositorio (#7).
2. David y Fable evalúan Penpot (#8).
3. David y Fable hacen el primer ticket del entorno (#6).
4. Al fusionarlo quedan libres los dos primeros tickets de fondo: el esqueleto de la API (#21) y el paquete de componentes UI (#22).

Hoy no hay ningún ticket de agente libre: todos dependen de ese primer ticket del entorno.

## Riesgos para el 31 de diciembre

Ordenados por lo que pueden costar.

| Riesgo | De dónde sale | Qué hay previsto |
|---|---|---|
| El camino crítico no tiene más holgura que los tres días de congelación | La estimación del bloque 2 | El orden de recorte: primero cae el tablón, el martes 22 |
| Leer sin cobertura con Next.js está sin comprobar sobre lo desplegado | Depende de una librería de terceros con esta combinación de versiones. En local, sobre una compilación de producción, funcionan los tres primeros casos con dos ajustes a Serwist (#43, el 14 de diciembre) | Las pruebas de extremo a extremo de los casos 1 y 2 tras cada despliegue, el caso 3 y el iPhone en manos de David, y la salida de la página estática. Ver «Lo que dio la prueba temprana» |
| Las pantallas se diseñan y se construyen en tres anchos, y el alcance se midió con uno | La pregunta 138, del 14 de diciembre | Sin medir. Lo primero que se sabrá es cuánto crece la sesión de diseño del #33 |
| La sesión de diseño pide más criterio de David del previsto, y la revisión externa encuentra arreglos en cada PR de agente | El checkpoint del 15 de diciembre: los agentes fusionan de 7 a 12 PR al día, las horas de David que quedan hasta el 27 son unas 50 y lo que tiene con fecha suma unas 53 | El camino de Alicante primero, D16 partido en dos y la revisión externa antes de David, E19. Pregunta 156 |
| La semana del 14 es la más cargada para David | Diseño casi a diario, tres especificaciones y una defensa | Las defensas no bloquean la demo, y las consultas de eventos son lo primero que se aplaza |
| La API gratuita tarda en torno a un minuto en despertar | El plan gratuito del proveedor | Las tres medidas que lo tapan, y el plan de pago como decisión del lunes 28 |
| El correo sale de una cuenta de Gmail | No hay dominio propio | Basta para la demo. Puede acabar en correo no deseado, y Google no recomienda las contraseñas de aplicación |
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
| Las condiciones de uso y la política de datos | Siguen abiertas, con su ticket y su fecha tope |

## Rastro de la entrevista

Continúa la numeración de `04-direccion-visual.md`.

| # | Pregunta | Apuesta de Fable | Qué dijo David |
|---|---|---|---|
| 23 | ¿Cuál es tu disponibilidad real, día a día, hasta el 31? | Tres horas los laborables, nada del 24 al 27, los fines de semana como margen: unas 44 horas | Mucho más. Todos los días salvo los festivos de Navidad, y entre 6 y 8 horas diarias si otras obligaciones no le interrumpen. La apuesta se quedó en menos de la mitad |
| 24 | ¿Son estos los hitos y el margen? | Tickets publicados el 8, entorno listo el 10, esqueleto desplegado el 12, núcleo completo el 27, congelación el 28 y demo el 31. El 24 y el 25, libres. Se planifica con 5 horas diarias | «Sí, como punto de partida». Y una objeción al reparto de las dos vías: Fable hablaba todo el rato de los tickets de Python de David y no decía qué pasa con el front |
| 25 | En el front, ¿diriges el diseño y revisas, y solo tecleas el componente de referencia? | Sí. Los agentes implementan desde la foto del contrato y David revisa cada PR de interfaz. El primer componente se hace en primer plano, para que el patrón que copian los agentes sea el suyo. Sustituida en esto por la 52: ya no hay componente de referencia en primer plano | «Me parece ok». Y otra objeción: no se había hablado del stack de front ni del de Python, y Fable no había propuesto ningún framework. Fable dejó escrita su hipótesis de trabajo, sin decidir, para poder estimar |
| 26 | ¿Con qué suscripción y con qué modelo corren las sesiones de fondo? | Con la suscripción de David y un modelo más barato que el de primer plano, dos sesiones a la vez. El gasto real por ticket se mide en los primeros y decide si se sube a tres | Suscripción Max hasta el 31 de diciembre; nunca tocó el límite semanal. Sin modelo fijo: el ajuste de modelo y esfuerzo más barato que no pierda calidad. Sin tope de dos: tantas sesiones como permitan el hardware y lo que el plan deje paralelizar. Pidió un entorno con mucho determinismo en hooks y scripts y reglas muy claras en `AGENTS.md`. Además dejó dicho que tiene reservas sobre no usar Next.js, para el bloque 3 |
| — | Sin pregunta. Con la 27 abierta llegó, por otra sesión de Claude de David, una condición para el servidor: David escribe las especificaciones ejecutables y los agentes todo el código. Fable pidió a David que la confirmara aquí | Fable daba por hecho que David escribiría cuatro o cinco tickets de Python | La confirmó cambiando quién escribe: «“Yo escribo las especificaciones” = “tú escribes las especificaciones y yo las reviso”» |
| 27 | ¿Es esta la lista cerrada para el 31? | El núcleo entero. El aval, el tablón y la gira entran en su versión mínima, aunque el orden acordado los hacía caer primero. Caen el equipo guardado y los avisos automáticos, con su sustituto | «De momento sí» |
| 28 | ¿La web es Next.js, con FastAPI como único servidor de datos? | Sí, con cuatro condiciones. Fable había apostado contra Next.js antes de oír las reservas de David | Sí: Next.js solo presenta. No React a secas, porque quiere exprimir el renderizado en servidor y el SEO de las páginas públicas. No entendió la condición de probar pronto la consulta sin cobertura ni por qué esa duda podía descartar Next.js. Fable la explicó y corrigió la salida: si falla, la consulta pasa a una página estática, y Next.js se queda |
| 29 | ¿El acceso a datos es SQL escrito a mano, sin ORM? | Sí: psycopg con las consultas a la vista y migraciones de Alembic escritas a mano, cada una con su vuelta atrás | Sí. El ORM puede venir más tarde si todo se vuelve más complejo: lo que se entrega son unos pocos CRUD con pocos endpoints. Preguntó cómo lo veía Fable, que matizó: la complejidad está en las reglas, no en las consultas. También dio por buena la precisión sobre las «hojas públicas» |
| 30 | ¿Todo en planes gratuitos: la web en Vercel, la API en Render y la base de datos en Neon? | Sí, con coste cero. El minuto que tarda en despertar la API se tapa de tres formas, y pagar 7 dólares al mes queda como salida con fecha | «Sí, coste cero». Antes preguntó si lo de Render es un patrón limpio, si es habitual en proyectos profesionales y si escala sin deshacer apaños, y qué eran los 7 dólares. La respuesta está en «El minuto que tarda en despertar la API». Pagar o no queda abierto hasta el lunes 28 |
| 31 | ¿Hexagonal en el servidor en su versión corta, sin hexagonal en la web, y FastAPI se queda? La abrió David con cinco preguntas: si se hace hexagonal, dónde, si los frameworks lo permiten, por qué FastAPI y por qué no Django | Sí a las tres. En el servidor, tres zonas con la regla de importación comprobada en la CI. En la web, tres fronteras y ninguna regla de negocio. Django trae hecho casi solo lo que no se usaría; lo que se pierde es el panel de administración | Pendiente. Sobre la web dijo que no lo tenía claro: necesita orden más allá de las carpetas por recorrido, el Atomic Design y las carpetas del router, sin llegar a hexagonal completa. Pidió una revisión de arquitectura. Fable rehízo la propuesta: cuatro papeles por recorrido, una regla de importación y una tabla de dónde vive cada estado. Después preguntó dónde van los hooks y las utilidades, si esto es un corte vertical y si las pruebas irán de fuera adentro. No la cierra, porque tiene más preguntas, y pidió dejarla anotada de momento. Siguió con la estrategia de pruebas del servidor, y dio la suya: unitarios para TDD de los módulos, integración en su mayoría para el caso de uso entero y extremo a extremo en el front con la CI. A los dos matices de Fable, unitarias solo en el dominio y extremo a extremo fuera de las dos aplicaciones, dijo «sí a todo». Y fijó dónde corren las de extremo a extremo: en la PR antes de que haya despliegue, y en el despliegue continuo desde que haya algo en producción. Después propuso el orden de la CI, con los mutantes tras las pruebas de cada parte mientras solo haya CI, y todos los mutantes en el despliegue cuando lo haya. Fable propuso sacarlos del despliegue: los de permisos en la PR y el resto de noche. David: «sí, me gusta y lo compro». Al final: «sí, la cerramos» |
| — | Sin pregunta de Fable. David preguntó qué son Nx y Turborepo y por qué no se van a usar | No hacen falta: el monorepo son dos aplicaciones y un paquete, la mitad es Python, y lo que dan es una caché que aquí aún no tiene nada lento que guardar. Se revisa si la CI frena a los agentes | Lo aceptó al cerrar la pregunta 31 |
| 32 | ¿TanStack Query para las pantallas con sesión, y lo propio de Next.js para las páginas públicas? La abrió David: por qué TanStack Query, si hace falta y si Next.js no trae una solución propia | Sí. Next.js no trae nada propio para pedir datos desde el navegador y su guía remite a una librería. TanStack Query y no SWR porque guarda la caché en el dispositivo con un complemento oficial | «Ok, lo compro» |
| 33 | ¿El código en inglés, con una traducción fija de cada término del glosario, y en español todo lo que lee una persona? | Sí. La traducción vive en una columna de `GLOSSARY.md` y es la única permitida. Las direcciones públicas, los textos y los correos van en español | «Sí, código siempre en inglés». La tabla de nombres queda en `GLOSSARY.md` para que la revise |
| 34 | ¿Se prepara la traducción desde el primer ticket de interfaz, solo en castellano, y el inglés se decide el martes 22? La abrió David: cuánto costaría tener el producto en castellano y en inglés | Sí. Prepararlo cuesta un ticket. El inglés completo son unos 5 tickets y entre 4 y 5 horas de David, casi todo en paralelo y al final | No esperó al martes 22: la traducción al inglés no entra en el MVP. Quizá sea la siguiente iteración inmediata, porque tener el producto en dos idiomas «nos facilitaría encontrar usuarios de prueba» |
| 35 | ¿La identidad se comprueba por correo, y quien responde a un «se busca» deja un correo que solo se comprueba si lo eligen? | Sí. Es gratis, sirve para los avisos y no añade ningún paso: abrir el trato que llega al correo es identificarse. El teléfono cuesta dinero en cada comprobación | «Sí, por correo». Y ya se verá si acaba en un dominio propio, en el SMS, en WhatsApp o en una aplicación nativa con notificaciones. Preguntó dónde vivirá el trato, si también en un correo. Fable: en el producto; el correo avisa y lleva el enlace, y al cerrar lleva un resumen como justificante |
| 36 | ¿Se empieza enviando por SMTP desde una cuenta de Gmail creada solo para esto, y el dominio se compra antes de que lo use otra persona? | Sí. Cuesta cero y entrega a cualquiera desde el primer día. El adaptador habla SMTP, así que pasar al dominio es cambiar la configuración | «Exacto, nueva cuenta, Last Responsible Moment» |
| 37 | ¿Entran los avisos que salen de un hecho, y los que salen de una fecha siguen fuera? | Sí. Los cinco primeros usan el envío que ya existe y van dentro del ticket del paso que los dispara. Los de fecha necesitan un programador de tareas | «Sí, lo compro» |
| 38 | ¿Cualquiera de las dos partes puede dar un trato por caído, con aviso a la otra y el plan B entrando en el acto? La abrió David: qué pasa si quien alquila tiene un problema de última hora y no puede cumplir | Sí. Hoy la única señal es el silencio en la reconfirmación, y la lista de carga se queda equivocada. Es un ticket pequeño | No objetó el mecanismo. Sobre la palabra: no hay una de músicos, y propuso «trato roto». Fable prefiere «caído», porque «romper» ya es dañar una pieza y «roto» señala a un culpable. Después: «caído» le suena a un fallo del servidor o a una banda que se cae del cartel, y ofreció «suspendido», «cancelado» o «abortado». Fable eligió «cancelado» |
| 39 | ¿Las especificaciones son tablas de datos que salen de preguntarte regla a regla, con un ejecutor que las lee? | Sí. Una fila se lee sin saber Python, cambiar una regla es cambiar una fila, y un agente no puede debilitar un test que solo lee una tabla | «Sí, me parece interesante». Y trajo una propuesta de otra sesión suya de Claude, preguntando si era lo mismo |
| 40 | ¿Se añade el compromiso de esa otra propuesta: antes de aprobar cada especificación David hace un cambio a mano, y la CI comprueba que hay un commit suyo hecho fuera de una sesión de agente? | Sí. No es lo que Fable proponía: lo completa. Con dos correcciones a cómo se comprueba, porque git no sabe quién teclea | «Sí, lo compro» |
| 41 | ¿Son estas las tres consultas de eventos? Cuántos «se busca» reciben respuesta, cuántas respuestas elegidas acaban en trato y cuántos tratos se cumplen o se cancelan | Sí. Cada una contesta a una hipótesis que hoy no tiene ningún dato: H17 y H20, H22 y H21 | «Sí, lo compro». Y preguntó cuántos bloques quedan: tres |
| 42 | ¿Se crea un archivo de prueba en los borradores de Figma de David, para saber si escribir funciona con su plan gratuito? | Sí. Es gratis y decide si hay que pagar. David tiene el plan Starter con asiento Full: 20 lecturas al mes, y la documentación no lo cuenta entre los planes que escriben | «Sí, pruébalo». Salió mejor de lo que decía la documentación: escribe y devuelve capturas. No admite un segundo modo en las variables |
| 43 | ¿Se empieza a diseñar con el plan gratuito de Figma, y solo se paga un mes si se toca un límite? | Sí. Los tokens mandan desde el repositorio, y el segundo tema se fotografía cambiando los valores de las variables | «De momento parece buena idea para salir del paso». Y corrigió la dirección: los tokens deberían ir de Figma al repositorio. Fable le dio la razón. Pidió un plan B y un plan C, y preguntó si existe «un Figma para pobres, o estudiantes» |
| 44 | ¿El plan B es Penpot, probado media hora antes de necesitarlo, y el plan C son prototipos en código? | Sí. Penpot es gratuito, sin límite de llamadas y con temas de verdad. Paper y pen.dev limitan demasiado en su plan gratuito. El plan de estudiantes de Figma exige estar matriculado | Pendiente. No está matriculado en nada. Le preocupa quedarse sin llamadas enseguida, y pide que dibuje Fable: él dirige. Autorizó terminar la prueba de aguante, y Figma cortó en la llamada 21. La pregunta se rehízo: pagar un mes de Figma, o Penpot. Respuesta: «no vamos a pagar por diseñar: hay que evaluar Penpot, no solo a nivel funcional sino también su migrabilidad a Figma, si cambiásemos de opinión» |
| 45 | ¿Se evalúa Penpot en primer plano con una prueba de 45 minutos, y si no pasa se diseña con prototipos en código? | Sí. Seis comprobaciones; las que deciden son ver lo dibujado y aguantar 40 llamadas. Migrar a Figma sería redibujar desde la foto del contrato, no convertir | «Sí, mañana» |
| 46 | ¿Son estos los doce componentes UI, con el botón como componente de referencia y este orden de diseño? | Sí. Entran solo los que pide una pantalla del núcleo y ninguno sabe nada del dominio. Se quedan fuera el diálogo modal, el aviso que desaparece solo y el esqueleto animado. Sustituida por la 52 en lo de los tickets y el componente de referencia: los doce se siguen diseñando, pero ya no son tickets | «OK». Y preguntó qué hace falta de él |
| 47 | ¿Se hace público el repositorio ya? | Sí. Da gratis las reglas que impiden un push a `main` y minutos de CI sin límite. Los documentos ya se escriben para ser públicos | «Ok, público». El repaso del historial encontró versiones antiguas con lo que David pidió retirar el 6 de diciembre |
| 48 | ¿Se crea un repositorio público nuevo con el historial limpio, y el actual se queda privado como archivo? | Sí. Reescribir el historial en el repositorio actual no basta, porque la primera PR conserva sus commits. Los tickets aún no están publicados, así que no se pierde nada | No: «esos datos me dan igual si se hacen públicos». El repositorio se hace público como está |
| 49 | ¿Los tres primeros tickets del entorno se hacen en primer plano, con David, y el resto ya los hacen agentes de fondo? | Sí. Son la estructura con `AGENTS.md`, los hooks con las reglas de rama, y la CI mínima con sus guardas. Son las reglas que vigilan todo lo demás, y todavía no hay nada que vigile a quien las escribe | «Sí, lo compro» |
| 50 | ¿Se aprueba el desglose para publicarlo en GitHub Issues? Son 51 tickets de agente y 31 de David, con la doble vía por semanas | Sí. Antes avisó de tres cosas: la prueba sin cobertura pasa al domingo 13, un ticket se parte en dos si su foto no está aprobada, y la semana del 14 es la más cargada para David | «Sí; si más adelante nos parecen grandes, los romperemos». Publicado el 8 de diciembre: la especificación es el issue 5, y los tickets van del 6 al 87 |
| 51 | ¿Penpot pasa la evaluación y es la herramienta con la que se diseña? | Sí. Pasan las seis pruebas, y las dos que deciden sin reservas: Fable ve lo dibujado y aguantó 42 llamadas. Los cuatro tropiezos tienen arreglo conocido | «Sí, apúntalo y abre el PR» |
| 52 | ¿Un componente UI se implementa por adelantado, con un ticket propio, o nace en la pantalla que lo usa y sube después al paquete? Salió al revisar la PR #89 | Nace en la pantalla. Se diseña antes, se implementa en su vista con la prueba de pantalla y se extrae a `packages/ui` con pruebas unitarias, en el mismo ticket, solo con lo que esa pantalla usa. Se cierran los doce tickets de componente (#39 y #44 a #54), las cinco pantallas dejan de esperarlos (once bloqueos menos) y el hito «Componentes UI» del lunes 14 desaparece sin otra fecha. Lo que le falta a cada componente lo dice la comprobación de Storybook (#25). La #59 es el ejemplo de referencia y puede no caber en una sesión: si no cabe, se parte entonces. Sustituye a la 46 en lo de los tickets. **Corregida por la 146** en dónde vive el componente y cuándo sube al paquete | «Ciclo del componente UI: se diseña => se implementa en la vista correspondiente con TDD outside in => se extrae a packages/ui con TDD de unitarios vigilando que el outside in siga verde, solo con lo que necesita en esa implementación => en la siguiente implementación a) si no necesita extensión porque se comporta igual => se instancia en la vista correspondiente con TDD outside in b) si necesita extensión porque añade otro comportamiento => se implementa a partir de una copia de la versión que haya en packages/ui en la vista correspondiente con TDD outside in => se hace el DRY en packages/ui con TDD de unitarios, vigilando que los outside ins afectados sigan en verde». Y antes: «hay que diferenciar entre diseñarlo e implementarlo y extraerlo». Aceptó cuatro precisiones: la extracción va en el mismo ticket, la copia no sale del ticket, un estado que ninguna pantalla usa no está en el componente y las historias se escriben al extraer. Primero dijo que los tickets se irían completando a medida que las pantallas usaran sus estados; el 8 de diciembre aceptó la propuesta de cerrarlos: «sí, paremos los parches» y, vista la propuesta entera, «ok, lánzalos» |
| 53 | ¿Qué tickets de agente corren en la nube y cuáles en la máquina de David? Abierta: la decide el ticket #40, D6 | La prueba de la nube ya no se hace con un ticket de componente, sino con el primer ticket de agente que esté listo. Qué tiene que tener una sesión en la nube (PostgreSQL, navegador, la herramienta de diseño conectada, cómo escribirse con otra sesión) es una propuesta sin decidir ni comprobar | «Todos los tickets que no necesiten de mi toma de decisiones activamente deberían ser susceptibles de hacerse en la nube». Decidida en la pregunta 130 |
| 54 | ¿Quien implementa lee también la herramienta de diseño, o solo la foto del contrato? Salió al revisar la PR #89 | Lee también la herramienta. Solo los nodos que registra la ficha, por su identificador, uno por variante y estado. La foto sigue siendo el contrato. El cómo está en `docs/agents/contract-photo.md` | «Quien implementa lee también la herramienta de diseño» |
| 55 | ¿Qué comprueba una prueba de ruta del servidor: solo lo que ve quien llama a la API, o también las filas de la base de datos? Salió al revisar la PR #89 | Lo visible desde fuera: la respuesta, una lectura posterior por HTTP y el correo que salió. Una prueba de ruta nunca mira una tabla: lo que no sale por HTTP se comprueba con la consulta del producto que lo lee, y lo que no debe guardarse lo vigila una especificación. Es un compromiso asumido: en la referencia de David para estas pruebas sí se miran las filas. Pendiente, para la sesión de especificaciones: que el señuelo se busque también en la tabla de eventos. Anotado en el #36 | «OK a mirar filas, a "lo visible desde fuera", porque me suena a user oriented y a no testear implementación sino output». Y sobre no mirar nunca una tabla: «OK, me lo voy a tomar como un tradeoff» |
| 56 | ¿Cómo prepara su estado una prueba del servidor? Salió al revisar la PR #89 | Con constructores y factorías que esconden cómo se guarda cada dato, para que las pruebas no cambien si un día hay un ORM. El constructor monta un objeto del dominio con valores por defecto, la factoría da nombre a los casos que se repiten, y se guarda por el puerto del repositorio: las pruebas nunca escriben SQL. Cuesta un constructor por tipo de dato, la primera vez que una prueba lo necesita | «Me gustaría una solución que escalase a ORM, aunque ahora nos cueste un poco más». Y sobre la forma: «Vale, lo acepto» |
| 57 | ¿Cómo fijan la hora las pruebas del servidor: con una librería que para el reloj del sistema, como `freeze_time`, o con el reloj como puerto? Salió al revisar la PR #89 | Con el reloj como puerto, que ya estaba en la pregunta 31. No se usa `freeze_time`: no engaña a PostgreSQL, y aquí el SQL se escribe a mano. Por lo mismo, la hora entra en cada consulta como parámetro y ninguna usa `now()`. Es un compromiso asumido: en la referencia de David para estas pruebas se usa `freeze_time`. Con qué comprobación se vigila en la CI está en la pregunta 61 | «Vale, lo acepto» |
| 58 | ¿Las rutas de la API son síncronas o asíncronas? Salió al revisar la PR #89 | Síncronas: rutas `def`, el controlador de PostgreSQL en su modo síncrono y, en las pruebas, el cliente de pruebas de FastAPI, sin complemento asíncrono. Es la forma más simple: una sola manera de escribir rutas y pruebas. Se revisa si una medición enseña que hace falta | «Ok a las 4» |
| 59 | ¿Cómo se aíslan entre sí las pruebas del servidor que tocan la base de datos? Salió al revisar la PR #89 | Las migraciones de verdad se aplican una vez por sesión de pruebas y las tablas se vacían antes de cada prueba. No se envuelve cada prueba en una transacción: es más rápido, pero esconde los fallos de `commit`. Las pruebas no corren en paralelo dentro de una copia de trabajo hasta que haga falta | «Ok a las 4» |
| 60 | ¿Qué forma tiene un error de la API y qué comprueba de él una prueba? Salió al revisar la PR #89 | Cada error lleva un código estable. Una prueba comprueba el estado HTTP y ese código, nunca el mensaje. Abierto: la forma exacta del cuerpo. Propuesta sin decidir: la de la RFC 9457, con el código en `type`. Fecha tope: antes de lanzar el #29 | «Ok a las 4» |
| 61 | ¿El `conftest.py` raíz del servidor está protegido, y qué convenciones de pruebas vigila la CI? Salió al revisar la PR #89 | Sí: lo crea el #21 y pasa a la lista protegida al fusionarse. Un agente escribe sus ayudas como funciones normales, sin otro `conftest.py`. La CI rechaza cuatro cosas: pedir la hora al sistema fuera del adaptador del reloj, o usar `now()` en el SQL; una prueba de ruta que importa un repositorio o el controlador de la base de datos, que solo importa el módulo de constructores; `dependency_overrides`, `monkeypatch`, `unittest.mock` y `freeze_time` fuera del `conftest.py` raíz; y un `conftest.py` fuera de la raíz. Van como criterios del #31 | «Ok a las 4» |
| 62 | ¿Las pruebas del servidor se agrupan en clases o son funciones sueltas? Salió al revisar la PR #89 | Funciones sueltas, sin clases, con un fichero por operación. Es la regla de la web de no usar `describe()` llevada a pytest, y cada prueba se lee sola. Es un compromiso asumido: en la referencia de David para estas pruebas hay una clase por ruta. Es barato de cambiar: pasar de una forma a otra es mecánico | «OK, apruebo tu propuesta» |
| 63 | ¿Con qué reglas de estilo se escriben las pruebas del servidor? Salió al revisar la PR #89, regla a regla | Cinco, de momento. El nombre dice lo que ve quien llama y cuándo: lleva el estado HTTP cuando el estado es lo que se prueba, y el efecto cuando lo que se prueba es el efecto. Tres partes, preparar, actuar y comprobar, separadas por una línea en blanco. Un comportamiento por prueba. Los valores esperados se escriben a mano. Los comentarios, solo para el porqué, y concisos. Quedan por revisar las demás propuestas de `docs/agents/testing/server/index.md` | Sobre el nombre: «OK, apruebo tu propuesta». Sobre las tres siguientes: «Aprobada». Sobre los comentarios: «Aprobada pero deben ser concisos, no caigamos en la excesiva verbosidad» |
| 64 | ¿Cómo se comprueba el cuerpo de una respuesta en una prueba del servidor? Salió al revisar la PR #89 | Con `assert` a secas, sin librería de comprobaciones ni ayudas propias. Una respuesta que sale bien es pequeña si su esquema, en el contrato guardado, no tiene listas y suma como mucho 8 campos contando los anidados. El 8 está a prueba: se revisa al terminar el primer recorrido. El fichero de una operación pequeña tiene al menos una prueba que compara el cuerpo entero; en una grande se comparan los campos por su nombre; y un cuerpo esperado escrito a mano no pasa de 8 valores. Lo vigila un guion en la CI, que empareja cada operación del contrato con su fichero de pruebas por el nombre y falla también si una operación no tiene fichero. Va como criterio del #31 | «Hay que decidir qué es "pequeño" y poner una guarda determinista». Y sobre la propuesta: «OK, apruebo tu propuesta» |
| 65 | ¿Basta con que una prueba de ruta compruebe el código de estado? Salió al revisar la PR #89 | No. Quien escribe, lee después: una prueba que llama a una ruta de escritura hace después una lectura por HTTP o mira el correo que salió. Si la escritura sale bien, se ve que el cambio se guardó; si se rechaza, se ve que nada cambió. Una lectura no necesita más: su cuerpo ya es el efecto. Lo vigila un guion en la CI, que va como criterio del #31. Su límite: una operación cuyo único efecto no se lea por HTTP ni salga por correo necesitará una excepción | «Ok, me quedo con la tercera propuesta(s) y su(s) correspondiente(s) guarda(s)» |
| 66 | ¿Cómo consigue una sesión una prueba del servidor? Salió al revisar la PR #89 | Por el flujo real de identidad, con una función de ayuda: pide el acceso, lee el código en la bandeja de salida y lo comprueba. No se falsifica la cookie ni se sustituye la dependencia de identidad | «Aprobada» |
| 67 | ¿Cuándo tiene una regla del dominio su prueba unitaria? Salió al revisar la PR #89 | La prueba de ruta es la norma. Una tabla unitaria del dominio aparece solo cuando dos pruebas de ruta serían iguales salvo en los valores. Es el criterio de la referencia de David, fuera por defecto y dentro cuando duele, convertido en algo que se comprueba. La CI rechaza dos pruebas de un fichero de ruta que quedan idénticas al borrar sus valores, y `parametrize` en una prueba de ruta. Una tabla unitaria solo importa del dominio, no recibe nada de la preparación común y lleva un borde por fila. Van como criterios del #31. Lo que no cubre: una regla con un solo caso se queda sin tabla, y a sus mutantes los matan las pruebas de ruta. Cómo corren los mutantes lo fija el #56 | «Ok, apruebo tu propuesta» |
| 68 | ¿Cómo se ordenan en carpetas las pruebas del servidor? Salió al revisar la PR #89 | El tipo de prueba arriba y el recorrido dentro de las rutas: `routes/<recorrido>/test_<operación>.py`, `domain/` para las tablas unitarias y `repositories/` para las pruebas de repositorio (esta última la quitó la pregunta 69). El recorrido de una operación es su etiqueta en el contrato OpenAPI, y con ella y el nombre la CI empareja cada operación con su fichero. Las guardas se aplican por carpeta. No es probar por capa: ninguna capa tiene pruebas por obligación. El #21 solo fija dónde cuelga la carpeta de pruebas dentro de la API | «Ok, apruebo tu propuesta» |
| 69 | ¿Tiene pruebas propias un repositorio? Salió al revisar la PR #89. Sustituye, en la estrategia de pruebas del servidor de la pregunta 31, al nivel «Repositorio, solo en consultas densas» | No. Una consulta se prueba por su ruta, desde fuera, aunque salgan pruebas casi iguales. Las tres consultas de eventos siguen comprobándose con su especificación. Abierto: la guarda de la pregunta 67 rechaza dos pruebas de ruta iguales salvo en los valores, y las combinaciones de una consulta como la del tablón pueden caer ahí. Propuesta sin decidir: una lista, en la configuración protegida, de las operaciones donde esa guarda no se aplica. Fecha tope: antes de lanzar el #71 | «Omitimos pruebas de repositorio, no queda claro el retorno, ya tenemos otras pruebas "desde fuera", no me preocupa cierta redundancia ("pruebas casi iguales")» |
| 70 | ¿Qué prueba lleva una migración, y cómo se mantiene el contrato guardado? Salió al revisar la PR #89 | Una migración no lleva prueba propia del agente: la ensaya la CI. Dos guardas cierran lo que el ensayo no veía. Un guion clasifica cada migración por sus sentencias: crear una tabla, un índice o una columna opcional es estructura, y cualquier otra cosa cuenta como tocar datos y exige su fila en la especificación. Y tras subir y bajar, el esquema tiene que ser idéntico al de antes. El contrato guardado se regenera con su comando y nunca se edita a mano; si dos ramas chocan en él, se rebasa y se regenera. La CI etiqueta sola la PR que lo cambia. Abierto: detectar los cambios de contrato que rompen a una web antigua. Fecha tope: antes de que use el producto alguien que no sea David | «OK, acepto tu recomendación» |
| 71 | ¿Se parte el ticket de las guardas, el #31, que pasó de 6 criterios a 14 con esta revisión? | Sí, en dos. El #31 se queda con la arquitectura y el vocabulario. El #94, E10, lleva las guardas de las pruebas del servidor, las dos de las migraciones y la etiqueta del contrato. Donde las preguntas 61 a 67 dicen «criterio del #31», ahora es el #94 | «Sí, conviene partirlo en 2» |
| 72 | ¿Qué teléfonos acepta la API del MVP? Salió al revisar la PR #89, al definir los datos de prueba | Solo números españoles. Decisión abierta: qué otros teléfonos se aceptan. Fecha tope: cuando haga falta el primero | «En la API del MVP comenzamos con números españoles, el resto de teléfonos vendrán luego y ya decidiremos cuáles: LRM» |
| 73 | ¿Qué es un dato de prueba «claramente falso»? Salió al revisar la PR #89 | Se define por tipo de dato. Un correo termina en `@example.test`, un dominio reservado para pruebas. Un nombre de persona, banda o sala es el papel del glosario y una letra, como `Band A`. Un teléfono es cualquier número con la longitud que acepta la API, sin más: se descartó buscarle un rango reservado y ponerle guarda. La CI comprueba los correos y los nombres, como criterio del #94. Las ciudades, las piezas y las fechas no son datos personales y quedan fuera | «Estamos tomándonos demasiadas molestias con los teléfonos, esto es un MVP, usemos números random con la longitud de caracteres necesaria y a correr» |
| 74 | ¿Qué forma tiene un constructor de datos de prueba: una función con valores por defecto, o una clase con métodos `with_…()`? Salió al revisar la PR #89 | Una clase, la forma de la referencia de David. Cada método dice en lenguaje del dominio lo que la prueba cambia, y devuelve el propio constructor. La cadena termina en `.build()`, que devuelve el objeto del dominio, o en `.save()`, que además lo guarda por el puerto del repositorio. La factoría es otra clase, que da nombre a los casos que se repiten y devuelve el constructor ya preparado. El `.save()` es un añadido de esta sesión, porque aquí no hay ORM que guarde | «La de [la referencia], porque los métodos hablan lenguaje de dominio, me parece más legible» |
| 75 | ¿Emergen solas las decisiones que esta revisión deja abiertas? | No todas: una línea en el plan no emerge. Se atan las cinco que no tenían nada que las hiciera saltar. La forma del cuerpo de un error es el #95 (D32), que bloquea al #29. Los «pendiente del #21» de la guía son un criterio más del #21. Cómo corren los mutantes del dominio queda anotado en el #56, y revisar el tope de 8 campos, en el #37. Detectar los cambios de contrato que rompen es el #96 (D33). Además, la exención de la guarda de pruebas casi iguales queda anotada en el #71 | «OK, que subagente aten esos cinco» |
| 76 | ¿Tienen que existir las guardas de las pruebas del servidor, el #94, antes de que un agente escriba la primera prueba de ruta en el #29? | No: el #94 no bloquea al #29. Las primeras pruebas se escriben con la guía. Cuando llega, el #94 pone las guardas y corrige las pruebas ya hechas que no las pasen. Cuesta algo de trabajo repetido y no retrasa el hito | «94 pondrá las guardas, y arreglará lo que se haya hecho que no pasaría las guardas» |
| 77 | ¿Qué forma tiene el cuerpo de un error de la API? Es la decisión D32, el #95, que dejó abierta la pregunta 60 | Un formato propio con un solo campo: `{"code": "deal_reconfirmed"}`. Sin `message`, porque nadie decide con él y el texto lo pone la web a partir del código. Sin `status`, porque ya viaja en la respuesta HTTP. Sin errores por campo, porque la web valida los formularios antes de enviar: todo fallo de validación responde 422 con `{"code": "validation_failed"}`. Los códigos van en `snake_case`, sin prefijos, y no se renombran. El contrato tiene un solo esquema de error. Se descartaron la RFC 9457, que con un solo cliente no aporta nada y se puede adoptar después renombrando `code` a `type`, y el `detail` que FastAPI trae por defecto, que cambia de forma según el error. Un campo nuevo y opcional se añade después sin romper a nadie, como los errores por campo cuando un formulario necesite uno que solo sabe el servidor. Desde el #29, los errores que FastAPI genera solo, el de validación y su `HTTPException`, salen con esta forma | «Me quedo con la 1» |
| 78 | ¿Se marcan solos los criterios de un ticket cuando se fusiona la PR que los cumple? Salió al revisar la PR #89 | Sí. La descripción de la PR copia cada criterio del ticket tal cual, en una línea `- [x]` si lo cumple. Al fusionarse, un workflow de la CI marca en el ticket cada criterio que coincide letra por letra con uno sin marcar, y comenta en la PR los que no coinciden. No marca nada a ciegas, ni siquiera con `Closes`: un ticket que se cierra con una casilla vacía es el aviso. Vale igual con `Closes #N` que con `Part of #N`. Es un criterio más del #19, porque el workflow es configuración de la CI. La PR #89 se fusiona antes de que exista, y sus criterios del #6 se marcan a mano | «Si un PR cumple checks de criterios, deberían marcarse automáticamente una vez mergeada» y, sobre la propuesta, «sí, apúntalo» |
| 79 | ¿Qué versión de Node se fija? Salió en el #6 | La 24: la línea con soporte largo más rodada, una por detrás, como Python 3.14 | La 24 |
| 80 | ¿Qué versión de pnpm se fija? Salió en el #6 | La 12, la última: es una herramienta, y el despliegue comprobaría que Vercel la acepta | La 11, sin sorpresas de una versión mayor recién salida. Queda la 11.29.0 |
| 81 | ¿Qué comprobador de tipos usa la API? El plan lo dejaba abierto. Salió en el #6 | mypy: el maduro, con complemento oficial de Pydantic, frente a ty | mypy |
| 82 | ¿Qué instala el #6 en cada parte? Salió en el #6 | Solo las herramientas de formato, lint, tipos y pruebas, con una prueba mínima por parte que comprueba la versión fijada. Next.js, FastAPI y Storybook entran en sus tickets, que comprueban sus versiones juntas | Preguntó si había otro ticket para los frameworks. Sí: el #21, el #28, el #22 y el #25. Con eso, solo las herramientas |
| 83 | ¿Quién puede escribir en la configuración protegida, si los tickets de agente del entorno y del esqueleto tienen que tocarla? Salió en el #18 | Lo dice el prefijo de la rama: `env/` puede y `ticket/` no | No: «si un agente quiere trampear las reglas, solo tiene que cambiar el nombre de rama». Queda la segunda apuesta: el permiso lo da quien lanza la sesión, con una variable que el agente no puede cambiar, solo a un ticket titulado «Entorno:» o «Esqueleto:», y nunca para las especificaciones ni para la foto. Una ruta queda protegida desde que existe en `main` |
| 84 | ¿Basta con que el lanzador dé ese permiso? Salió en el #18 | Sí | «OK, pero ese enfoque necesita un interruptor del que solo yo seré responsable»: cuando esté lo necesario para el MVP dirá que se cierre, y nadie tendrá autorización hasta que decida abrirlo. Es un fichero que solo cuenta en su versión de `main` |
| 85 | ¿El freno «al terminar» vale también en una sesión de primer plano? Salió en el #18 | No: solo en las de fondo. Con David delante, parar en rojo para enseñar un paso o preguntar es legítimo | «OK, cuando estoy delante no tiene mucho sentido» |
| 86 | ¿Cómo se distingue un ticket que devuelve un agente entre los que ya llevan `ready-for-human`? Lo planteó David en el #18: «veo muchos tickets ready-for-human ahora mismo y no sabría priorizar mi atención, porque no tengo ni avisos, ni kanban» | Una tercera etiqueta, `agent-stuck`, para todo ticket que devuelve un agente. Los avisos y el tablero, en un ticket aparte | Sí a la etiqueta, junto a un tablero kanban donde reordenar los tickets por prioridad, moverlos según su estado y tener una columna de bloqueos. El tablero no entra en el #18: es el D34, el #99 |
| 87 | ¿Qué se hace con «`main` no admite una PR con la CI en rojo», que no se puede cumplir ni probar hasta que exista la CI del #19? Salió en el #18 | Mudar esa mitad del criterio al #19 y aplicar ya en GitHub la regla de `main`: solo por PR, sin push directo, sin push forzado y sin borrado, sin excepción para nadie | «Sí a mudarla» |
| 88 | ¿Pasan las salvaguardas por ESLint y Prettier, como las otras tres partes? Salió en el #18, al migrar los hooks a TypeScript | No. Prettier no previene bugs, y lo que ESLint añadiría sobre `tsc` apenas cabe en unos hooks síncronos. A cambio, `tsc` enciende los avisos de lo que no se usa y de las funciones que no devuelven en todos los caminos, sin ninguna dependencia nueva | «OK, sólo TS en la raíz» |
| 89 | ¿Cómo es el tablero de tickets, quién pasa a Bloqueado un ticket devuelto y quién avisa a David? Salió en el #99 | Cuatro columnas: Por hacer, En curso, Bloqueado y Hecho. El hook de «al terminar», que ya pone `agent-stuck`, pasa también el ticket a Bloqueado: no necesita ningún secreto nuevo, aunque no ve una etiqueta puesta a mano. Sin aviso de momento, porque GitHub no avisa de lo hecho con la propia cuenta, que es la de los agentes: David lo ve en el tablero | Cinco columnas, con En revisión entre En curso y Bloqueado; un flujo de serie la llena al enlazar una PR. Sí al hook. Sin aviso de momento: la decisión sigue abierta hasta que se lancen agentes de fondo en serie con el lanzador (#23). Las salidas que quedan, un aviso al móvil desde el hook o una cuenta de GitHub aparte para los agentes |
| 90 | ¿Quién pone el orden de los tickets dentro de cada columna del tablero? Salió al cerrar el #99 | David, arrastrando las tarjetas. Fable ofreció dejar un primer orden hecho con las fechas del plan y los bloqueos | No: «no quiero arrastrar tarjetas a mano: el propósito era tener un tablero automático». Fable propuso un campo «Fecha» en el tablero y una vista que ordena cada columna por él, con la fecha del plan en cada ticket abierto. GitHub no ordena por bloqueos, pero el lanzador solo arranca los tickets libres. El lanzador pasa además a En curso cada ticket que arranca. David: «sí, abre el ticket y apúntalo en el plan». Es el D35, el #102; lo de En curso, en el #23. Al hacerlo, la fecha de un ticket de agente salió de su hito de GitHub, que es el de su semana en la doble vía |
| 91 | ¿Qué hace la CI con una PR que toca las especificaciones, la foto del contrato o el interruptor? La nota del #19 solo fijaba la regla de la configuración que vigila: la toca la PR de un ticket titulado «Entorno:» o «Esqueleto:». Salió en el #19 | El mismo mecanismo para todo, por el título del ticket que enlaza la PR: la foto solo la toca la PR de un ticket «Diseño:», y las especificaciones, la de uno «Especificación:». El interruptor no tiene ticket: lo cambia una PR que no toca ningún otro fichero, para que no vaya escondido en otra. Exigir además el commit de David en una PR de especificación sigue en el #24. Las alternativas eran vigilar de momento solo la configuración, o exigir que esas PR no toquen nada más, sin mirar el título | Eligió la apuesta: «Por título del ticket» |
| 92 | ¿Qué se hace con «la primera migración de la API sube y baja en la CI» y «la CI falla si el contrato OpenAPI guardado no coincide con el que genera el código», que el #21 no puede cumplir hasta que exista la CI del #19? Salió al revisar la PR #106, cuando David preguntó si sus dos casillas vacías esperaban algo de él | Mudar los dos criterios al #19, igual que en la pregunta 87: el #19 es el que hace que la CI ejecute `pnpm check:api`, y con eso quedan cumplidos los dos. En el #21 quedan como «con un comando», que es lo que la PR #106 entrega: `uv run python -m tools.migrations` y `uv run python -m tools.contract --check`, dentro de `pnpm check:api` | «Muévelos a 19 y díselo a la sesión Ejecución del issue #19» |
| 93 | ¿Entran en el #19 dos cosas que su ticket no pide y que Fable había dejado fuera? Salió al revisar la PR #108 | Sí, las dos, antes de fusionar. Un cambio en el paquete de componentes UI lanza también la comprobación de la web: la PR #105 hace que la web dependa del paquete, y sin eso una PR que solo toca el paquete no la comprobaba. Y la CI falla si el `uv.lock` no está al día, en vez de rehacerlo y pasar | «Añádelas» |
| 94 | ¿Qué se hace con que GitHub bloquee `pull_request_target`? Desde el 2 de diciembre de 2026 lo bloquea por defecto en los repositorios públicos, y `pr-rules.yml` y `criteria.yml` lo usan: es el evento que los hace correr con la copia de `main`. Fable no conocía la regla, y el marcado de criterios de la PR #108 no llegó a arrancar. Salió al fusionar la PR #108 | La vía que documenta GitHub: una política de Actions del repositorio que permite ese evento solo a esos dos workflows. No cambia código, la crea Fable por la API y se borra con otra llamada. El riesgo del evento es ejecutar código de la PR con los permisos de `main`, y esos dos workflows solo lo leen con git. La alternativa era rehacerlos sin ese evento, con `workflow_run`, que tiene el mismo tipo de riesgo y más piezas | Eligió la apuesta: «Política acotada, la creo yo» |
| 95 | ¿Se añaden ya `ci` y `pr-rules` como comprobaciones obligatorias en la regla de `main`? Salió al cerrar la PR #109, la de prueba, que falló como debía con la copia de `main` | Sí, sin excepción para nadie y sin exigir que la rama esté al día con `main`. Si la propia CI se rompe, bloquea todas las PR, y la salida es que David quite las dos comprobaciones de la regla y las vuelva a poner después | Primero: «no conozco las implicaciones de lo que me estás preguntando». Con ellas explicadas: «sí, añádelas» |
| 96 | ¿Cuál es la voz de trabajo? Salió en la sesión de diseño 1 (#20) | Atkinson Hyperlegible Next. De seis familias libres medidas, es la única que distingue 1, l e I, y 0 y O, sin activar nada. Un fichero con todos los pesos pesa 31 KB en subconjunto latino. Escribe los idiomas europeos de alfabeto latino, y no el griego ni el cirílico. Sus cifras de ancho fijo son opcionales: falta decidir cómo se activan igual en la herramienta de diseño y en el navegador | «Me quedo con Atkinson». La voz de las ciudades sigue abierta |
| 97 | ¿Qué palabra lleva el estado de un trato cancelado? `04-direccion-visual.md` decía «Falló» y el glosario, «trato cancelado». Salió en la sesión de diseño 1 (#20) | «Cancelado». «Falló» es la palabra del resultado: lo que una parte dice de la otra después del concierto | «Cancelado me vale». Queda sin palabra el «se busca» al que nadie responde, que compartía fila con el trato fallido: Fable propone decidirla en la sesión de diseño 2 (#26) |
| 98 | ¿Lleva la PR de la foto el CSS regenerado? El #20 pide que esa PR solo toque la carpeta de diseño, y una prueba del #22 exige que el CSS generado del paquete de componentes UI vaya a la par del fichero de tokens. Salió en la sesión de diseño 1 (#20) | Sí: que la PR de la foto lleve también el CSS regenerado | No: «NO quiero CSS en esta PR». Queda por decidir, antes de abrir la PR de la foto, cómo sigue en verde esa prueba cuando cambie el fichero de tokens. Sustituida por la 99 |
| 99 | ¿Lleva la PR de la foto el CSS regenerado? Sustituye a la 98, el mismo día | Fable explicó lo que implica dejarlo fuera: la prueba del #22 fallaría en `main` sin que la CI lo viera, porque un cambio en la carpeta de diseño no lanza la comprobación del paquete de componentes UI. Ofreció dos salidas, las dos con un ticket de agente más | «Me retracto de lo del CSS, que vaya en la PR». La PR de la foto toca la carpeta de diseño y el CSS generado, y nada más. El criterio del #20 que pide tocar solo la carpeta de diseño no está editado |
| 100 | ¿Cuál es la voz de las ciudades? Salió en la sesión de diseño 1 (#20) | Primero, Big Shoulders. Después de dibujar las candidatas, Barlow Condensed, peso 700: es la única que mete un nombre largo en una línea a 40 px en un móvil de 320 px, pesa 19 KB con un solo peso y tiene cifras de ancho fijo. David pidió ver Interstate, que es de pago, y se dibujó su pariente libre, Overpass, también con el espaciado apretado | «Ok, me gusta Barlow» |
| 101 | ¿Qué blanco lleva el producto? Fable había dibujado un blanco cálido, de papel, `#F4EFE4`, como fondo de día y como tinta de noche. Salió en la sesión de diseño 1 (#20) | Un blanco frío, `#F4F6F7`, dibujado junto al cálido para comparar. Con él la tinta sube de 15,5:1 a 16,4:1. La prueba del paquete de componentes UI tiene escrito el blanco cálido de ejemplo: la PR de la foto la toca, además del CSS | No le acababa el cálido: «me gustaría un blanco un poco más frío, como el de las señales de tráfico: que sea el usuario el que elija la temperatura de luz de su dispositivo, si le molesta». Visto: «sí, me quedo con el frío, llévalo también a la noche» |
| 102 | ¿Puede la tensión ser un ámbar más saturado, ahora que el blanco es frío? La pidió David: «si la accesibilidad lo permite». Salió en la sesión de diseño 1 (#20) | De día, poco: un texto a 7:1 sobre un fondo claro tiene que ser oscuro, y un ámbar oscuro es un marrón. Cinco opciones dibujadas y medidas. La apuesta, la E: el ámbar vivo `#FFA400` solo como relleno, con el borde y el texto de tinta encima a 8,9:1, y un tono oscuro `#744800`, a 7,3:1, para el texto suelto y el borde. De noche, la N2: el mismo `#FFA400`, a 8,9:1. Cuesta dos tokens más: el relleno de tensión y lo que va encima | «E y N2» |
| 103 | ¿Lleva el producto rojo y verde, además del ámbar? La abrió David: si habrá algún momento crítico de verdad como para usar un rojo, y si algo tan minimalista cubre las confirmaciones y los mensajes de éxito. «Hay que darle una pensada para saber si resolverá nuestros problemas: si no lo hace, es solo estética». Salió en la sesión de diseño 1 (#20) | No añadirlos: la gravedad se distingue con la forma, el borde para lo pendiente y el relleno para lo que pide actuar ya. Sin ninguna prueba de uso. Una segunda opinión de interfaz, pedida por David, se aparta de la apuesta: el verde no, porque lo resuelto es lo normal y la calma es que no haya ámbar; un rojo sí, reservado a lo que ya no tiene arreglo, que es un trato cancelado y la acción de cancelarlo | Abierta: «decisión abierta porque es controvertida: rojo, verde y ámbar siguen siendo utilizados en semáforos, por ejemplo, pese al daltonismo», y la convención es muy fuerte. Se decide en la sesión de diseño 2 (#26), con la pantalla más difícil dibujada con rojo y sin él, y este criterio: de un vistazo, qué pide actuar ya, qué puede esperar y qué está resuelto. Decidida en la pregunta 127 |
| 104 | ¿Cómo se distingue el pulsado del foco en el botón secundario? Los dos eran un doble marco. Salió en la sesión de diseño 1 (#20), de la revisión de las fichas | Que el pulsado del secundario se rellene de tinta. Dibujado con el relleno y con el marco interior, igual que el principal, para que un secundario en espera no se confunda con un principal en reposo. Y que el foco se suma a cualquier estado, dicho primero solo con palabras en la ficha | «Ok» al relleno. Del foco sumado: «quiero verlo dibujado». Se dibujan las siete combinaciones con foco: tres por cada variante del botón y una del enlace. Dibujadas, las aprobó el 11 de diciembre, junto con el marco interior del secundario pulsado: cada combinación es un estado con su nodo y su captura |
| 105 | ¿Cómo llevan las cifras el ancho fijo? Quedó abierta en la pregunta 96 | Con CSS, sin modificar la fuente. La herramienta de diseño no lo activa, así que en una captura con cifras su ancho puede no coincidir con el del navegador. La alternativa, un fichero de fuente modificado, obligaba a David a subirlo a mano a la herramienta | «Si Penpot funciona así, es lo que hay» |
| 106 | ¿El texto y la estructura de página son de la sesión de diseño 1? Sus tres requisitos venían del #44. Un comentario del #20 los pone en las fichas de esta sesión, aunque los criterios del #20 no los nombran | Dibujarlos en la sesión 2, que necesita los títulos para la hoja | Preguntó si son de este ticket, y dio la regla: «cada tarea cumple con su ticket (y sus requisitos)». Fable lee que sí lo son, por ese comentario: la ficha de texto y estructura sale de esta sesión |
| 107 | ¿Qué se hace en el fichero de diseño con lo que se compara y no se elige? Salió en la sesión de diseño 1 (#20): las láminas de las tipografías candidatas y de las opciones de color seguían junto a lo decidido, y David dijo que eso le confundía a él y confundiría a un agente | Archivarlo en una página aparte del fichero, como imágenes planas, con una línea que diga qué se eligió en su lugar | No: «eso seguirá llevando a los agentes a la confusión». La regla: «lo descartado se va a la basura». Se borra del fichero al decidir. Lo que se comparó y por qué queda en esta tabla |
| 108 | ¿Cuánto espacio entre palabras e interlineado lleva la voz de trabajo? La abrió David al ver la propuesta de texto en la sesión de diseño 1 (#20): en Atkinson le parecían exagerados, «especialmente en los cuerpos más grandes y en los pesos altos», con la información dispersa. Medido: el espacio de la fuente es de 0,28 em, el más ancho en proporción a sus letras de las seis fuentes medidas. Se compararon tres ajustes, dibujados a 320 px y con el texto al 200 %: el de entonces (0,28 em; interlineado 1,5 en el texto y 1,2 en los títulos), uno medio (0,25 em en el texto y 0,23 em en negrita y títulos; 1,4 y 1,15) y uno fuerte (0,23 em y 0,20 em; 1,3 y 1,05) | Una mezcla: 0,25 em e interlineado 1,4 en el texto; 0,20 em en negrita y en los títulos; interlineado 1,1 en los títulos, y no 1,05, para que una mayúscula con tilde no toque la línea de arriba. Se aparta del criterio 1.4.8 de WCAG, de nivel AAA, que pide 1,5 dentro del párrafo y que no está entre los criterios de la dirección visual | «La mezcla». El espacio entre palabras va en dos tokens y se aplica con CSS |
| 109 | ¿Qué tamaños y qué espacios llevan el texto y la estructura de página? Es la ficha que la pregunta 106 puso en la sesión de diseño 1 (#20) | Cinco estilos: título de página a 28 px, título de sección a 22 px, texto y texto fuerte a 18 px, y ciudad, en la voz de las ciudades, a 40 px. Ningún tamaño por debajo de 18 px: si la sesión 2 necesita un rótulo menor, se añade allí. La estructura: 16 px de margen a los lados, 32 px entre bloques y 12 px entre un título y su texto. Y una regla que salió al dibujarla con el texto al 200 %: una cifra y su unidad no se separan al partir la línea | «Ok», el 11 de diciembre, con el ajuste de la pregunta 108 |
| 110 | ¿Cómo se ve el botón deshabilitado? Salió al cerrar la sesión de diseño 1 (#20): una revisión de accesibilidad de las fichas avisó de que el borde discontinuo, con el rótulo a contraste completo, era una diferencia débil al sol | El borde discontinuo y el rótulo en tinta, a contraste completo, para no bajar de 7:1 en ningún texto | «Sí, deshabilitado es flojo; prefiero un ink al 50 % y el borde continuo». La tinta al 50 % da el mismo valor en los dos temas, `#85878A`. Contra el fondo está a 3,32:1 de día y a 4,93:1 de noche: es la única excepción al mínimo de 7:1 en el texto, y WCAG no le pide contraste a un control inactivo. Es también la única mezcla que pasa de 3:1 contra el fondo y contra la tinta en los dos temas. El porqué de un botón deshabilitado va siempre en un texto junto a él, a contraste completo |
| 111 | ¿Se puede apagar una guarda con un comentario en el código? Salió en la revisión externa de la PR #124: hoy un `eslint-disable` sin motivo apaga cualquier regla y nada lo ve | Hay tres salidas: prohibirlos, exigir un motivo o dejarlo como está | «Exigir un motivo». La CI rechaza el comentario que apaga una regla sin decir por qué, en la web, en el paquete de componentes UI y en la API. Lo construye el #31 |
| 112 | ¿Entran `GLOSSARY.md` y el `package.json` de la raíz en las rutas protegidas? Salió en la revisión externa de la PR #124: las guardas leen el glosario, y el `package.json` lanza las del servidor | Sí. Proteger no impide cambiarlos: solo los cambia David, o un ticket de entorno o de esqueleto. A cambio, un agente no puede apagar una guarda quitando la palabra del glosario o la orden del `package.json` | Primero, «deberían ser susceptibles de modificación, hay que pensarlo más a fondo». Explicado qué cambia, «OK, protégelos». Lo construye el #31 |
| 113 | ¿Qué se hace con `event`, `item` y `result`? El glosario los prohíbe sin matices, y son palabras corrientes en el código de interfaz. Salió en la revisión externa de la PR #124 | `event` tiene un sentido técnico, el evento de la interfaz, como `request` y `response`: se permite en la web, salvo en `model/`, `data/` y `src/shared/api/`, y en todo el paquete de componentes UI. `item` y `result` siguen prohibidos: se sustituyen sin esfuerzo | «Tu recomendación». Lo construye el #31. Lo que hace el #81 con sus eventos se decide antes de que empiece |
| 114 | ¿Se acepta `contract`, que el glosario prohíbe, con el sentido de «contrato de la API»? Salió en la revisión externa de la PR #124: el agente del #31 lo permitió por su cuenta | Sí, solo en `apps/api/tools/`, donde vive el guion del contrato | «OK» |
| 115 | ¿Qué se hace con lo que el #31 dejaba abierto: la guarda de solo tokens en el CSS, las guardas de las pruebas de la web y el SQL dentro de textos? Salió en la revisión externa de la PR #124 | Un ticket para cada guarda. El SQL se descarta: un nombre prohibido en una tabla casi siempre va con su clase, y esa sí se comprueba | «OK a tu recomendación». Las guardas de las pruebas de la web son E11, el #139. La de los tokens es E12, el #140 |
| 116 | ¿Se arregla en la PR #124 la prueba del lanzador que falla a veces? El agente del #31 vio que `launch.test.ts` falló 2 de 13 veces, porque lee el registro de una ejecución mientras se escribe | No: el #31 no lo pide, y mezclaría un arreglo ajeno con las guardas. Va en un ticket propio, que se puede hacer en la nube | «OK, ticket». Es E13, el #142 |
| 117 | ¿Cuántos niveles de tensión lleva la etiqueta de estado, y cómo se ven? Salió en la sesión de diseño 2 (#26) | Tres. Calma, sin caja a la vista. Pendiente, con el borde, la forma y la palabra en el color de tensión. Urgente, con la caja rellena. La escala no depende del color. Una segunda opinión de interfaz, pedida sin darle los argumentos de Fable, coincide y añade una regla para la ficha: la tensión nunca va sin un texto a la vista que diga por qué, como el plazo | «Me vale», el 13 de diciembre. Qué color lleva el nivel urgente sigue abierto en la pregunta 103 |
| 118 | ¿Qué silueta lleva la caja de la etiqueta de estado? La segunda opinión de interfaz avisó de que, con el radio del botón, una etiqueta pendiente se lee de día como un botón secundario pequeño: entre el color de tensión y la tinta hay 2,26:1. Salió en la sesión de diseño 2 (#26) | Extremos redondos. Se dibujaron junto al radio del botón y a las esquinas rectas, al lado de los dos botones. Cuesta un token nuevo. La segunda opinión prefería decidirlo con la etiqueta dentro de la fila; Fable, decidirlo ya y revisarlo allí | «Me vale», el 13 de diciembre. Se revisa al dibujar la fila de lista |
| 119 | ¿Qué palabra lleva el «se busca» al que nadie responde? Quedó abierta en la pregunta 97 | Primero, «Sin respuesta». La segunda opinión de interfaz la rechazó: la dirección visual ya usa «sin respuesta todavía» para lo que aún se espera, y un «se busca» abierto también está sin respuesta. Propuso «Nadie respondió», donde el pasado dice que el plazo se acabó, y Fable la hizo suya | «Me vale», el 13 de diciembre: «Nadie respondió» |
| 120 | ¿Qué formas llevan los siete estados en la etiqueta de estado? Salió en la sesión de diseño 2 (#26) | Siete formas geométricas: cuadrado, triángulo, aro, medio círculo, círculo, aspa y raya. La segunda opinión de interfaz pidió que el medio círculo tuviera silueta propia, y avisó de que el triángulo es también el signo de «reproducir» | Abierta el 13 de diciembre: «me recuerda más a reproducir música que a resolver problemas de backline», y a la interfaz de un programa de producción musical. Pidió ver otra opción, «algo menos abstracto y más iconográfico», y compararlas antes de decidir. Decidida en la pregunta 121 |
| 121 | ¿Qué formas llevan los siete estados en la etiqueta de estado? Cierra la 120, el mismo día | Se dibujaron tres juegos sobre los estados del producto. El geométrico. Uno iconográfico: visto, furgoneta, lupa, reloj, doble visto, aspa y bocadillo vacío. Y una mezcla, de la segunda opinión de interfaz: visto, furgoneta, megáfono, reloj, visto en círculo, aspa y raya. La segunda opinión dio la razón a David en el geométrico: cuadrado, triángulo y círculo son parar, reproducir y grabar. Fable apostó por la mezcla con la lupa en vez del megáfono, que a 20 px se parece al icono de volumen | La mezcla, con el megáfono: «la lupa es demasiado "buscar" y cuando no lo es, significa "zoom"», y «poner la lupa no escalará» si algún día hay un buscador. El megáfono es «una solución de compromiso que quizás más adelante podamos mejorar», porque la forma va siempre con su palabra. Los juegos geométrico e iconográfico se descartan. Queda por elegir el dibujo del megáfono, entre cuatro. Las formas son trazos de 2 px en una rejilla de 20 px, y eso fija el estilo de los pictogramas de la sesión de diseño 3 (#27) |
| 122 | ¿Qué dibujo lleva el megáfono de «Se busca»? Quedó abierto en la pregunta 121 | Cinco dibujos: con una raya de sonido, sin ella, macizo e inclinado, de plantilla, y sin raya e inclinado. El quinto lo pidió la segunda opinión de interfaz: el icono de altavoz siempre es horizontal, y un megáfono de aviso va inclinado. David había señalado la raya: «quizás lo que ensucia al megáfono sea la rayita de la derecha». Fable y la segunda opinión coinciden en el quinto. A tamaño real es algo menos nítido que el horizontal, y no se ha visto en un móvil | «De acuerdo con 5, aunque sigue siendo solución de compromiso: habrá que observar bien a los usuarios, así que cuando vayamos a abrirlo al público necesitaremos métricas de uso». Es D40, el #151, y está en la lista única, #137 |
| 123 | ¿Cómo se ven los tres tipos del aviso, y de dónde sale su pictograma? Salió en la sesión de diseño 2 (#26) | La misma escala que la etiqueta de estado: la información, sin caja; la tensión, con el borde y el pictograma en el color de tensión; el error, con la caja rellena. La información se dibujó también con un borde de tinta, que es el botón secundario estirado y de día queda a 2,26:1 del borde de la tensión. El pictograma llega desde fuera, como la forma de la etiqueta. La segunda opinión de interfaz coincide y pone dos límites: el error lleva siempre el aspa, y el triángulo de alerta que Fable había dibujado sobra, porque roza la señal de tráfico. Su reserva: el aviso con borde se parece a un campo de texto, y hay que compararlos cuando el campo esté dibujado, en la sesión de diseño 3 (#27). Para la ficha: sin acción dentro, sin título y sin cerrar a mano, y un aviso por sitio | «1 A, 2 coincido, 3 OK», el 13 de diciembre. Qué color lleva el error sigue abierto en la pregunta 103 |
| 124 | ¿Cómo se le dice a quien usa el producto algo que pasa detrás, como la espera de la primera carga? La abrió David al ver un texto de muestra del aviso: «Despertando el servidor. Tarda unos segundos» | Fable había escrito ese texto. Lo sustituye por «Abriendo la hoja. La primera vez puede tardar un minuto» | «Nuestra comunicación con el usuario nunca puede ser» así: «ese es nuestra jerga de informáticos, es lo que pasa detrás; si no sabemos qué decirle lo que pasa al usuario desde un idioma que entienda, debemos ser creativos». La regla está en `04-direccion-visual.md`, «Cómo no habla», y en `docs/agents/web.md` |
| 125 | ¿Cómo es la fila de lista? Salió en la sesión de diseño 2 (#26) | Título, dato y etiqueta, con la etiqueta a la derecha, en la línea del dato si cabe y en una tercera si no. Una flecha dice que la fila lleva a otro sitio. Entre filas, una línea de 1 px en tinta, que pide un token nuevo. La acción es un botón secundario, abajo a la derecha, y una fila navega o lleva acción, nunca las dos: es la regla de la segunda opinión de interfaz, para que un toque fallado junto al botón no navegue. Fable dibujó el foco por fuera, como en el botón, y la pulsada con un marco por dentro, sin invertir, porque el color de tensión sobre tinta da 2,26:1. Los extremos redondos de la etiqueta, que la pregunta 118 dejó a falta de verla aquí, se confirman | Tres cambios, el 13 de diciembre. El foco: «al menos dejaría fuera el border bottom, idealmente haría foco por dentro del padding». La pulsada: «invertiría con masa de color y texto en negativo». Y el espacio: «los separadores necesitan un pelín más de blanco arriba y abajo aunque sacrifiquemos espacio: me imagino leyendo eso en la furgona por la mañana, cansado aún del bolo de anoche, y se me juntan las líneas». Redibujada: el anillo va por dentro, a 4 px del borde y sin tocar la línea; la pulsada pasa entera a los colores del otro tema, con su etiqueta, y así no hay que recolorear nada; el relleno de arriba y abajo sube de 12 a 16 px. La segunda opinión retiró su objeción a invertir. «Me gusta más, sigamos». Queda para la ficha: un contorno de respaldo en el modo de alto contraste, y que el CSS generado pueda aplicar el tema contrario a un solo elemento |
| 126 | ¿Cómo es el dato con su rótulo? Salió en la sesión de diseño 2 (#26) | El rótulo arriba, a 18 px y en peso normal, sin crear un tamaño menor: es lo que la pregunta 109 dejó para esta sesión. El dato a 28 px, que ya existe, también en la hora: a 40 px una dirección no cabe. El teléfono y la dirección no se pulsan: llevan debajo un enlace con su verbo, «Llamar» y «Abrir en el mapa», donde irán sus pictogramas. Se dibujó también el dato subrayado como enlace. La segunda opinión de interfaz coincide, y añade que el dato queda seleccionable y que un toque accidental sobre una dirección a todo el ancho es fácil. Discrepó en el peso: prefería el normal, porque en la lámina el cero tachado en negrita se cerraba. Fable pintó las cifras con el fichero de la fuente al triple de resolución y el cero no se cierra; no se ha visto en un móvil. Queda cierto que el dato en negrita a 28 px es igual que el título de página | «Sí», el 13 de diciembre: 28 px para todo, negrita, el enlace debajo con su verbo y el rótulo a 18 px |
| 127 | ¿Lleva el producto rojo y verde, además del ámbar? Cierra la 103 | Se dibujó la pantalla más difícil dos veces en cada tema, solo con ámbar y con un rojo en la etiqueta «Cancelado» y en el botón de confirmar una cancelación, y las etiquetas en gris y con dos simulaciones calculadas de daltonismo. Un rojo que llegue a 7:1 con su texto no puede ser vivo: de día es oscuro, `#A3001C`, y de noche ese mismo rojo queda a 2,18:1 del fondo. Fable apostó por no añadir ninguno: «Cancelado» y «Nadie respondió» llevan al mismo sitio, el plan B, y de noche el rojo era la señal más apagada de la lista. La segunda opinión de interfaz, que en la sesión 1 defendía el rojo reservado, cambió al no con lo dibujado, por las mismas razones, y sostuvo el no al verde: lo resuelto se ve en que no haya ámbar | «Verde no; rojo es para cosas muy puntuales, como para confirmar una cancelación o cualquier otro tipo de acción crítica/destructiva», y a la segunda opinión: «normal que no lo veas claro, porque no se ha usado como conviene». Redibujado solo en el botón que confirma algo irreversible, con un valor por tema, como el ámbar: de día `#A3001C` con texto claro, y de noche `#FF8078` con texto oscuro, a 7,28:1 del fondo. Fable y la segunda opinión cambiaron al sí: en una acción el rojo no informa, rompe el automatismo de pulsar el botón principal. Sus reglas: solo en ese botón y en su pantalla de confirmar; nunca en etiquetas, avisos, textos, enlaces ni pictogramas; uno por pantalla; con la pregunta como título, la consecuencia escrita y un verbo con su objeto; y nunca en la misma pantalla que el ámbar, que de noche queda a 1,23:1. «1 OK». La variante del botón, con su reposo y su foco, y sus dos tokens por tema «se dibuja en la otra sesión», la del trato (#57). Sin comprobar: que el rojo de noche se lea «rojo» y no «coral» en un móvil |
| 128 | ¿Cómo dice el contrato «los colores del otro tema» de la fila pulsada? Quedó para la ficha en la pregunta 125 | El CSS generado solo aplica un tema a la página entera. Fable iba a añadir un solo token, el color de tensión del otro tema, y a intercambiar la tinta y el fondo en la propia fila. La segunda opinión de interfaz, pedida sin darle los argumentos de Fable, propuso tres tokens con los valores del otro tema: `color.inverse.surface`, `color.inverse.ink` y `color.inverse.tension`. La fila pulsada da ese valor a `color.surface`, `color.ink` y `color.tension`, para sí misma y para lo que lleva dentro, y la etiqueta no se entera. Intercambiar dos propiedades en el mismo elemento las deja sin valor, y así no hay que tocar el generador. Fable la hizo suya | Sin decidir todavía: va en la PR de la foto del contrato, que David aprueba al fusionarla |
| 129 | ¿Se dibuja todo en una sola página del fichero de diseño? La abrió David al cerrar la sesión de diseño 2 (#26) | En esa sesión la herramienta dejó de guardar una y otra vez: cada guardado tardaba 60 s y su servidor contestaba con un error, también con un cambio de menos de 1 KB. Leer y exportar no fallaron nunca. La hipótesis de David: la página única ha crecido demasiado, y una página por ticket lo evitaría. A favor: fallan las escrituras y no las lecturas, la página creció durante la sesión y la pantalla iba a trompicones. En contra: el fichero entero pesa 636 KB, y con el mismo tamaño unas veces guardó en 40 ms y otras no guardó. La otra hipótesis, también sin probar: la nube de la herramienta iba cargada un lunes a primera hora. Fable la adoptaría aunque no se confirme, porque cuesta poco: los tokens y los componentes son del fichero y se comparten entre páginas, un nodo se recupera por su identificador desde cualquier página, y un fallo en una página no arrastra a las demás. Se pierde ver todo el sistema de un vistazo: la herramienta es el taller, y el escaparate será el Storybook publicado, que sigue aplazado. La prueba, al empezar la siguiente sesión de diseño y antes de dibujar: un cambio mínimo en una página nueva y otro en la antigua, midiendo los dos guardados | «Sí, queda como decisión», el 14 de diciembre: cada ticket de diseño dibuja en su propia página, con su propio «Léeme». Lo ya aprobado no se mueve, porque sus identificadores están en los registros de las fichas. Las dos causas siguen siendo hipótesis. La prueba se hizo el 14 de diciembre por la tarde, al empezar la sesión de diseño 3 (#27): crear y borrar un rectángulo se guardó en 0,3 s y 1,2 s en la página nueva, y en 1,1 s y 2,2 s en la antigua, sin ningún error. No distingue las dos páginas: la antigua guardó bien, y el fallo no se reprodujo |
| 130 | ¿Cómo se prepara una sesión en la nube, y qué tickets de agente corren allí? Cierra la 53 | La prueba del #40, con el #128: la sesión abrió la PR #155 con la CI en verde, pero empezó con Node 22, `uv` 0.11 y Docker apagado, y lo instaló y arrancó ella. Su navegador no es la versión que pide Playwright, y la descarga está bloqueada, así que `pnpm check:ui` no pasa. `gh` solo responde por REST. Dos salidas: un guion de preparación del entorno de claude.ai/code, sin más coste que la suscripción, u Orca con una máquina preparada por copia de trabajo, que lanza desde un guion y deja escribirse entre sesiones, pero necesita un proveedor de pago. Fable recomendó el guion, por ser lo más barato | «Para el Criterio 3 vamos a seguir tu recomendación». El guion de preparación de claude.ai/code, que hace el #156. Con el entorno preparado, todo ticket de agente puede correr en la nube, salvo los «Entorno:» y los «Esqueleto:», que siguen en la máquina de David: su permiso `BACKLINE_GUARDS=1`, en la nube, solo cabe como variable del entorno, y se lo daría a todas las sesiones. Hasta entonces, todos en la máquina de David. Sin resolver: que el lanzador abra la sesión, y si `gh` llega por GraphQL al tablero |
| 131 | ¿Qué dibujo llevan los seis pictogramas de la sesión de diseño 3 (#27)? | Volver, añadir, compartir, llamar, dirección y sin cobertura, en la familia de la sesión 2. «Compartir» se dibujó de dos maneras: una bandeja con una flecha hacia arriba, y tres puntos unidos. Fable apostó por la bandeja, que a 20 px le parecía más limpia. «Sin cobertura» son tres barras tachadas, y Fable avisó de que es el más flojo a tamaño real. Al verlos junto a los de la sesión 2, David preguntó por qué la raya lleva los bordes duros: era un rectángulo relleno, y al lado del «añadir», de extremos redondos, parecía de otra familia. Fable propuso redibujarla como un trazo de 2,5 px con los extremos redondos, como el visto y el aspa | «Sí, redibuja; compartir B; sin cobertura OK», el 14 de diciembre. «Compartir» son los tres puntos unidos, y la bandeja se borra. La raya cambia en su nodo, que conserva el identificador, y en su fichero. Ninguna captura aprobada la enseña. De volver, añadir, llamar y dirección: «sí», el mismo día |
| 132 | ¿Cómo es el campo de texto, y se confunde con el aviso de tensión? La comparación la dejó pendiente la pregunta 123. Salió en la sesión de diseño 3 (#27) | La caja del botón: 48 px de alto, borde de 2 px en tinta y radio de 4 px, con el rótulo siempre encima. El foco, el anillo del botón. El error, debajo, con el aspa y el texto, y el borde en el color de tensión; se dibujó también con el borde en tinta. El código de 6 cifras, en un solo campo: el sistema escribe el código entero en el campo que tiene el foco, y seis casillas de una cifra se quedan con la primera. Fable creía que el campo no se confundía, y que el parecido más fuerte era con el botón secundario. Para separarlos dibujó tres salidas: dejarlo como está, un texto de ejemplo en el campo vacío, que propuso David, y otra silueta, con esquinas rectas, borde de 1 px y una línea de 3 px abajo. Apostó por la silueta: el texto de ejemplo solo ayuda con el campo vacío, y el único gris que hay, el de deshabilitado, queda de día a 3,32:1 | Sobre la confusión: «a mí me han parecido lo mismo a primera vista, luego al fijarme en los labels he caído». «Uno solo», «E1» y «S2», el 14 de diciembre: el código va en un solo campo, el error lleva el borde en tensión y el campo vacío lleva un texto de ejemplo, con la caja como está. El color de ese texto se dibujó de dos maneras: el gris de deshabilitado, que de día no llega al 4,5:1 que WCAG AA pide a un texto de ejemplo, y un gris nuevo, `#4E5054` de día y `#A6A8AB` de noche, a 7,45:1 en los dos temas. «El gris nuevo». Cuesta un token semántico y dos primitivos |
| 133 | ¿Cómo es el selector, y quién pinta su lista? Salió en la sesión de diseño 3 (#27) | La caja del campo de texto con la flecha de la fila de lista, girada hacia abajo, a la derecha. Solo se dibuja cerrado: al abrirlo, la lista es la del sistema, que ya se maneja con teclado y con lector de pantalla. Una lista propia habría que dibujarla, construirla y probarla con cada lector, y ninguna pantalla la pide. Se pierde que la lista abierta lleve la letra y los colores del producto. Sin elegir, lleva una invitación en el gris del texto de ejemplo. Los mismos estados que el campo. La pregunta 137 quitó después el deshabilitado | «Lista de sistema, el dibujo OK», el 14 de diciembre |
| 134 | ¿Cómo son las opciones: una entre varias, y casillas? Salió en la sesión de diseño 3 (#27) | El grupo lleva su pregunta encima, en negrita. Cada opción es una fila de 44 px que se pulsa entera, con el control de 24 px a la izquierda. Una entre varias: un círculo, y la elegida lleva un punto dentro. Casilla: un cuadrado con el radio del botón, y la marcada se rellena de tinta y lleva el visto. El error va debajo del grupo, con el aspa y el texto, y los controles pasan el borde al color de tensión. El foco se propuso alrededor de la fila entera de la opción, que es lo que se pulsa; la alternativa era solo alrededor del control | «Me gustan, foco en la fila», el 14 de diciembre. Los textos de muestra, con piezas en casillas, le hicieron preguntar si el producto admite una banda con dos guitarristas, o sin batería: sí. El nombre de una pieza es texto libre y una hoja lleva las piezas que haga falta; lo cerrado es quién la pone, una banda del cartel o la sala. Los textos de muestra se cambiaron para no sugerir una lista cerrada de piezas |
| 135 | ¿Cómo se rellenan la fecha y la hora? Salió en la sesión de diseño 3 (#27) | Dos campos, uno para la fecha y otro para la hora, con la caja del campo de texto. Son los del sistema, como la lista del selector: validan la fecha solos. La alternativa eran tres casillas de texto, día, mes y año, que se ven igual en todas partes pero obligan a construir la validación y el salto entre casillas. Fable dibujó también el día de la semana debajo de la fecha y un error de «ese día no existe». David preguntó qué pasa si no se teclea la barra, y si un selector de día no resolvía mejor el día de la semana y ese error. La barra no se teclea: en el ordenador el campo viene partido en día, mes y año. Y el selector de día ya viene con el campo: en el móvil se abre el calendario del sistema, con los días de la semana, y no deja elegir un día que no existe. Con eso el error dibujado pasa a ser dejar la fecha vacía, y el día de la semana se quita de aquí: se decide al diseñar la hoja (#33), si hace falta. Sin probar en un móvil | «Me gusta el campo del sistema por la validación», y aclarado lo demás, «me parece ok», el 14 de diciembre |
| 136 | ¿Cómo es la barra de página? Salió en la sesión de diseño 3 (#27) | Son dos barras. La de arriba lleva la vuelta atrás, que es un enlace con la flecha y el nombre del sitio al que vuelve, y debajo el título. La de abajo se queda fija, sobre el fondo y con una línea fina encima, y lleva una o dos acciones: la secundaria a la izquierda y la principal a la derecha, a partes iguales, o apiladas con la principal arriba si no caben. La página reserva al final el alto de la barra, para que lo que tiene el foco no quede debajo. Fable propuso que la de arriba no se quede fija: en un móvil, dos barras fijas se comen casi un tercio de la pantalla. Y que el enlace diga el nombre del sitio y no «Volver», para saber adónde lleva | «No» a la barra de arriba fija. «Con nombre, pero si es muy largo habrá que elidirlo con puntos suspensivos para que no se rompa en dos líneas». «Me valen los dibujos», el 14 de diciembre. La pregunta 163 cambió después las dos acciones: van siempre apiladas |
| 137 | ¿Tienen estado deshabilitado el campo de texto, el selector, las opciones y la fecha y hora, y reciben el foco? ¿Cómo se anuncia el error de un campo? Salió al revisar la PR de la sesión de diseño 3 (#27) | La foto llevaba el deshabilitado que pedía la tabla de componentes, con foco como el botón, y el error del campo en una región con `role="alert"`. Las dos cosas por analogía con el botón y el aviso, sin haberlas hablado | «El foco a campo y/o botón deshabilitado me parece un fallo», el 14 de diciembre, tras revisar la PR #164. Los cuatro componentes pierden el deshabilitado y el deshabilitado con foco. Un campo que recibe el foco pero no se puede cambiar es en HTML un campo de solo lectura, no uno deshabilitado, y `aria-disabled` no impide escribir en un campo. El valor de un campo es un dato que hay que poder leer, y el color de deshabilitado está a 3,32:1: la excepción de contraste vale para el rótulo de un botón, no para un dato. Y el sistema ya tiene la regla en el enlace: «Si no se puede ir a un sitio, el enlace no está». La regla nueva: un dato que la persona no puede cambiar se enseña como texto, junto a quién puede cambiarlo, y no como un campo apagado. El botón no cambia: conserva su deshabilitado y su `aria-disabled`. El mensaje de error de un campo ya no va en una región con `role="alert"` ni en ninguna región viva: el campo lleva `aria-invalid="true"` y `aria-describedby` apuntando al mensaje, y el lector de pantalla lo dice cuando el campo tiene el foco. Varios campos con error a la vez serían varias interrupciones simultáneas. Cuando el error aparece al enviar, el formulario, no el campo, lleva el foco al primer campo con error. Se valida al enviar el formulario, no al salir del campo: «Vamos a por lo más simple, esto es MVP», el mismo día. Si un día se valida al salir del campo, esta regla se revisa, porque el lector de pantalla no diría el error hasta volver al campo. El aviso no cambia |
| 138 | ¿Sale el MVP solo en móvil? La abrió David al ver las primeras láminas de la sesión de diseño 4 (#33) | Fable había dibujado la identidad solo a 390 px, como las tres sesiones anteriores. Al preguntar David, comprobó que no había ningún ticket, criterio ni token para una pantalla ancha, y que lo único escrito era «Móvil primero» en `03-solucion.md`. Propuso una sola columna con un ancho máximo, centrada, sin layouts propios de tablet ni de escritorio | «Mobile first no significa que solo salimos en mobile: es un approach, no un requisito. Para el MVP el producto se tiene que defender al menos en esos dos viewports más», el 14 de diciembre. El producto se defiende en móvil, tablet y escritorio. Cómo, lo decide David sobre las láminas del #33: está en «Los tres anchos» |
| 139 | ¿Cómo se defiende una pantalla en tablet y en escritorio? Salió en la sesión de diseño 4 (#33) | Fable dibujó la pantalla de pedir el correo a 390, 768 y 1280 px: una sola columna con un máximo de 576 px, centrada, y la barra de abajo fija en los tres anchos, con el botón limitado al ancho de la columna. Dijo que en escritorio la barra fija no se defendía, porque el botón queda lejos del campo y pegado al borde de una ventana donde no hay pulgar, y que la hoja podía pedir dos columnas | Tres respuestas, el 14 de diciembre. La columna única: «de momento sí: pongámosle ancho fijo a partir de desktop». La barra de abajo: «en tablet sí, pero en desktop no: ese CTA debe ir debajo del formulario adaptado al tamaño del texto (y su padding), alineado a bandera izquierda». Los anchos de muestra, 768 y 1280 px: «de momento OK». Lo que queda abierto está en «Los tres anchos» |
| 140 | ¿Cómo es la pantalla de identificarse? Salió en la sesión de diseño 4 (#33) | Tres pantallas, una pregunta en cada una: pedir el correo, escribir el código y la página a la que lleva el enlace del correo, que pide un toque para entrar. La identidad sale al guardar la hoja ya escrita, como pide el ADR 0001, y por eso su vuelta atrás dice «Crear la hoja». Fable puso «Enviar otro» en la barra de abajo, junto a «Entrar», porque la barra tiene una variante de dos acciones. La otra voz de la sesión lo bajaría al contenido, bajo el campo: pegado a «Entrar» y con su mismo tamaño, un toque fallado anula el código que se está escribiendo. Fable le dio la razón. Preguntó además si en tablet la columna no tiene tope, si el escritorio empieza en 1024 px y si la columna mide allí 576 px | «OK a todo», el 14 de diciembre, con un cambio de texto: «No necesitas contraseña», y no «No hay contraseña», porque «suena a ventaja». «Enviar otro» va bajo el campo y la barra lleva solo «Entrar». La identidad sale al guardar la hoja. Los anchos están en «Los tres anchos». El 15 de diciembre: la pantalla del enlace que ya no vale deja de titularse «Entrar» y dice lo que pasa, «El enlace ya no vale», como pidió la otra voz de la sesión |
| 141 | ¿Qué lleva cada pantalla de la hoja y cómo se pasa de una a otra? Salió en la sesión de diseño 4 (#33) | Seis pantallas en móvil, un estado cada una: crear la hoja, la hoja, añadir una pieza, la pieza con «nos vale» o «traemos lo nuestro», la lista de carga y la vista del día. Fable dibujó «nos vale» pieza a pieza, entrando desde cada fila, y «quién eres» dentro de esa pantalla. La otra voz de la sesión lo haría en una sola pantalla, sacaría «quién eres» a una pregunta propia, subiría las piezas en la hoja, llamaría «Banda 1» y «Banda 2» a los campos de las bandas y pondría «qué cargo» lo primero en la vista del día. Fable usó una palabra nueva, «Sin cubrir», con borde de tensión y una raya | El 14 de diciembre. «Nos vale» o «traemos lo nuestro» se dice en una sola pantalla, para todas las piezas. «Quién eres» se pregunta antes de empezar, y pide el nombre, la banda y el papel en ella: el papel es un dato nuevo, que no estaba en el #63. «Me vale “Sin cubrir”». En la vista del día, primero qué cargo, a qué hora pruebo y a qué hora toco, «porque es la info de urgencia», con las dos horas en una fila; después la dirección de la sala, y al final a quién llamo. En la hoja las piezas van lo primero: «cuando conocemos la hoja nuestra primera preocupación son las piezas, son el primer problema a resolver». «Banda 1, Banda 2», de acuerdo. El relleno del enlace, que no lo deja alineado con el texto, se queda como está: «entiendo el tradeoff». El 15 de diciembre: «Decir qué nos vale» va como acción en la barra de la hoja, y «Añadir una pieza», como botón al final de la lista. El papel en la banda se escribe a mano, sin lista cerrada |
| 142 | ¿Hace falta un color de calma, en oposición al de tensión? La abrió David en la sesión de diseño 4 (#33) | David: el espacio en vertical está bien trabajado, pero las listas se van a hacer largas, y con ellas el desplazamiento. `04-direccion-visual.md` dice que no hay verde, que lo resuelto se dice con una frase y con que no haya ámbar, y que si todo lleva color nada avisa. Fable dibujó una hoja de ocho piezas de tres maneras: como está; sin color nuevo, con una frase que cuenta lo que falta y lo sin cubrir arriba, en su bloque; y con un color de calma en la forma y la palabra de lo resuelto | El 15 de diciembre: «ordenar y contar + color de calma me gusta». Las dos cosas a la vez: la frase que cuenta lo que falta y lo sin cubrir arriba, y un color de calma en la forma y la palabra de lo resuelto. El color es el mismo que el de la marca (pregunta 143). Quiere probar el azul de los carteles de autopista y autovía en vez de un verde, para no parecerse a otras aplicaciones de marca verde. Fable dibujó #0F4C9C de día, con contraste 7,6:1, y #7FB2F0 de noche, con 8,1:1: el azul de día no se lee sobre el fondo de noche. Avisos de Fable y de la otra voz de la sesión: una palabra azul en una lista se parece a un enlace, y el azul de cartel acerca el producto al «anuncio de la DGT» que David descartó en la pregunta 20. David: «sí, es peligroso lo del azul por el efecto DGT, pero ahora es decisión de compromiso... como en todo MVP». El azul se queda para el MVP y se revisa con la marca, en D41 |
| 143 | ¿Necesita el producto una identidad a la vista: nombre, logotipo, símbolo y una cabecera? La abrió David en la sesión de diseño 4 (#33), al ver las pantallas: «no sé qué producto es, no sé dentro de lo que estoy, no sé quién me habla». Dudaba de si era el momento | Partirlo: la cabecera con el nombre provisional, ahora y dentro del #33, porque es estructura de todas las pantallas; el símbolo, el nombre definitivo y el color de marca, en una decisión aparte, D41, que no bloquea el MVP. Fable propuso el nombre escrito en la voz de trabajo y sin símbolo, y desaconsejó usar para la marca el color de calma de la pregunta 142 | «Sí» a partirlo, el 15 de diciembre, con cuatro cambios. No se diseña logotipo ni símbolo, pero se diseña contando con los dos. La marca es un símbolo cuadrado a la izquierda, que aguante como icono de pestaña y como pantalla de arranque, y el nombre a la derecha. El nombre va en la voz de las ciudades, con una modificación ligera que lo haga memorable. Y el nombre provisional es «bookliner». Dónde aparece la cabecera y el color de la marca siguen abiertos. El 15 de diciembre, sobre la lámina 8: en móvil y en tablet, una pantalla con tarea en curso no lleva marca. Para distinguir el nombre de los nombres de ciudad, va en el peso 500 de la misma familia, y David propone redondear sus bordes «para que hable el idioma de la iconografía»: el redondeo es dibujo del logotipo y queda en D41. La marca lleva color, y es el de calma de la pregunta 142 |
| 144 | ¿Qué frases lleva la hoja arriba, según cómo esté? Salió en la sesión de diseño 4 (#33), al aprobar las láminas | Fable dibujó «Faltan 2 piezas de 5.», «Todo resuelto. Nos vemos en la sala.» y, sin piezas, «Todavía no hay ninguna. Añade la primera: una pantalla de bajo, la batería, lo que vaya a compartirse.» | David, el 15 de diciembre: «Todo resuelto. Mucha mierda.», «Faltan x piezas de y. Queda faena.» y «Todavía no hay ninguna. Añade la primera: una pantalla de bajo, la batería, lo que vaya a compartirse. Comencemos ya.». Con eso aprobó las láminas 7 y 9 a 14 del #33: crear la hoja, la pieza, la lista de carga, la vista del día, «¿Quién eres?», la hoja y «Qué nos vale». Amplía una regla de `04-direccion-visual.md`, que reservaba la frase humana a cuando algo queda resuelto: en la hoja la lleva también lo que falta y la hoja vacía. Con la aprobación queda cerrado que la hoja no cambia de estructura en escritorio. El enlace de la hoja a la vista del día, que Fable había llamado «Ver el día», se llama «Lo que te toca»: David no entendía adónde llevaba |
| 145 | ¿Cómo se titula la vista del día, y llevan el criterio de los tres anchos los tickets de pantalla que no citan foto? Salió al entregar la foto del #33 | Fable avisó de dos cosas. El enlace «Lo que te toca» llevaba a una pantalla titulada con la fecha sola, «Sábado 19 de diciembre»: el enlace y el título no se llamaban igual. Y cinco tickets con pantalla, #64, #74, #75, #78 y #84, no tenían el criterio de los tres anchos, porque no citan ninguna foto | David, el 15 de diciembre. El título es «Lo que toca el» y el día entero: «Lo que toca el sábado 19 de diciembre». El día de la semana va en minúscula por ortografía; David lo escribió con mayúscula y Fable se lo dijo. Ocupa dos líneas en móvil y tres a 320 px. Los cinco tickets llevan el criterio: «La pantalla se defiende en los tres anchos: móvil, tablet y escritorio, como dice «Los tres anchos» del plan». No dice «como su foto» porque no la citan |
| 146 | ¿Cuándo sube un componente UI al paquete, y dónde vive antes? Salió al revisar la PR #183 | Corrige la 52. Un componente UI no llega a `packages/ui` hasta que lo usa una segunda pantalla. Mientras solo lo usa una, vive en `apps/web/src/features/<recorrido>/ui/`. Primera pantalla: se diseña, se implementa en su vista con la prueba de pantalla y, con la prueba en verde, se extrae a `ui/` de su recorrido y la prueba vuelve a pasar, sin tocar `packages/ui`. Segunda pantalla: si el componente ya está en `packages/ui`, lo usa desde el paquete; si necesita ampliarse, se copia a su `ui/` y se amplía hasta que su prueba de pantalla pase, y la variante se lleva al paquete. Si vive en el `ui/` de otro recorrido, nunca se importa desde fuera: se copia a su `ui/` y se usa ahí hasta verde (ampliado si hace falta), y después una sola versión sube al paquete con sus unitarias e historias, los dos recorridos la importan de allí y se borran las dos copias. Esto último se corrigió el 15 de diciembre al revisar la PR #190. Las pruebas unitarias y las historias se escriben al llegar al paquete. Siguen valiendo: un estado que ninguna pantalla usa no está en el componente, la copia no sale del ticket y nada que la ficha no diga. Un commit atómico por paso, con las comprobaciones en verde. Dos tickets lo hacen cumplir: el #186 (E17) pone el papel `ui/` en la regla de importación y el #187 (E18) pone la CI en rojo si el paquete guarda un componente que usa un solo recorrido o un estado que ninguna pantalla usa | David, el 15 de diciembre: «después de que funcione en la vista, con tests verdes, en el mismo ticket se extrae el componente PERO dentro del slice de la feature y se corre el test otra vez, no a los paquetes de UI»; «units y stories al llegar al paquete»; «la carpeta se llamará ui/». Sobre la PR #183: «sólo construimos lo que necesitamos, con lo que necesitamos y cuando lo necesitamos: las abstracciones vienen después, deben ser emergentes aunque se tenga todo clarísimo». El caso 2a se corrigió el 15 de diciembre al revisar la PR #190: «duplicar, y luego DRY en paquetes» |
| 147 | ¿En qué sesión se dibuja la vista de quien organiza de un «se busca» ya publicado? Salió en la sesión de diseño 5 (#41) | No la nombraba ningún ticket de diseño: el #41 dice publicar, la página pública, la tarjeta y el formulario de respuesta, y el #57 empieza en «elegir una respuesta». La construyen el #65, que cambia la fecha límite y el plan B y cierra sin elegir, y el #70, que enseña las respuestas. Fable recomendó dibujarla en el #41, porque esos dos tickets esperan a esa foto y no a la del trato | «OK, aquí, hoy», el 15 de diciembre, y «que se enteren los demás tickets». La vista se dibuja en el #41 y va en su foto: compartir el enlace, ver las respuestas, cambiar la fecha límite y el plan B, y cerrar sin elegir. Elegir una respuesta sigue en el #57, que parte de esa pantalla. Está apuntado en el #41, con un criterio nuevo, y en las notas del #57, el #65 y el #70 |
| 148 | ¿Desde dónde se publica un «se busca», y qué pasa si la pieza tiene cambios sin guardar? Salió en la sesión de diseño 5 (#41) | Fable propuso un botón secundario, «Publicar un «se busca»», en la pantalla de la pieza, debajo de «Quién la pone» y solo cuando nadie la pone. La segunda opinión de interfaz dio el sitio por bueno y avisó de un riesgo: es un botón que saca de un formulario, y con cambios sin guardar o se pierde lo escrito o se publica el dato viejo. Propuso esconder el botón mientras haya cambios. Fable prefería que el botón guardara y siguiera, porque un botón que aparece y desaparece desorienta | David, el 15 de diciembre, pidió las consecuencias para quien lo usa y preguntó si alguien había pensado en deshabilitarlo. Nadie lo había propuesto, y las dos voces lo prefirieron a lo suyo. Decidido: el botón no desaparece. Con cambios sin guardar se deshabilita, y la frase de encima dice por qué: «Guarda los cambios y podrás publicar el «se busca».» Nada se guarda sin pulsar «Guardar». Cuesta dos pasos más que guardar y seguir, porque «Guardar» devuelve a la hoja: se deja así. Cambia la ficha y las capturas de `gig-sheet-piece`, que ya estaban aprobadas, en la PR de la foto del #41 |
| 149 | En la página pública de un «se busca» y en su tarjeta, ¿qué va más grande, la pieza o la ciudad? Salió en la sesión de diseño 5 (#41) | Fable dibujó la ciudad a 40 px, en la voz de las ciudades, por encima de la pieza, que iba a 28 px como título de la página: es el único sitio con carácter que deja `04-direccion-visual.md`. La segunda opinión de interfaz se apartó: quien abre el enlace se pregunta primero «¿tengo yo eso?» y después «¿dónde?» | David, el 15 de diciembre: «la pieza se tiene que ver más grande que la ciudad, en la página pública también». En las dos, la pieza es lo más grande y la ciudad va debajo, en su voz. En la página pública la pieza va a 48 px, un tamaño que no existía: hace falta un token nuevo, que entra con la foto del #41. Encima lleva el rótulo «SE BUSCA». Qué papel lleva la tarjeta sigue abierto: David pidió estudiar antes con qué convive en un chat |
| 150 | ¿Qué papel lleva la tarjeta del «se busca», si es una imagen fija y no puede seguir el tema de quien la recibe? Salió en la sesión de diseño 5 (#41) | Fable dibujó tres: tinta sobre el fondo claro, tinta clara sobre el fondo oscuro y tinta sobre el color de tensión, como una fotocopia en papel de color. Apostó por la tercera, y la segunda opinión de interfaz coincidió. David pidió estudiar antes con qué convive. El estudio encontró poco: ninguna aplicación de mensajería documenta a qué tamaño enseña la imagen, cómo la recorta ni el color de sus burbujas. Lo único oficial es que, para salir grande en la más usada, la imagen mide al menos 300 px de ancho y pesa menos de 600 KB. Fable dibujó los tres papeles a unos 290 px dentro de burbujas claras y oscuras, como aproximación: el claro se funde con la burbuja clara, el oscuro con la oscura, y el ámbar destaca en las cuatro. A ese tamaño el rótulo y la marca no se leían | «OK a la C», el 15 de diciembre: el papel ámbar. Y la marca crece, porque «se tiene que ver muy bien para contribuir al growth orgánico del producto». En la tarjeta la marca va en tinta, no en su color: sobre ámbar no se lee. Queda sin probar cómo la enseña y la recorta cada aplicación: se prueba al construirla, en el #67, enviándose el enlace |
| 151 | ¿Qué enseña la página pública de un «se busca» que ya no admite respuestas? Salió en la sesión de diseño 5 (#41) | David preguntó cuándo sale el aviso de cerrado, porque cada caso merece su pictograma. Fable lo miró en el dominio: son tres casos, no dos. Hay trato cerrado, pasó la fecha límite o quien organiza lo cerró sin elegir. Y avisó de una contradicción: lo que fijó la matriz de permisos dice que un «se busca» cerrado o vencido deja de ser público y su página ya no se ve, y el #67 dice que la página dice que ya no admite respuestas. Fable la había dibujado enseñando todavía la pieza, el día y la sala. Propuso que las dos reglas caben si la página dice qué pasó y no enseña nada más | David, el 15 de diciembre: un «se busca» cerrado deja de ser público, «y así debe ser al menos para el MVP». La página cerrada lleva la marca y una frase, y no enseña la pieza, las especificaciones, el día, la sala ni la ciudad. Una frase y un pictograma por caso: «Ya hay trato. Este «se busca» está cerrado.», «Se acabó el plazo para responder.», con el reloj, y «Ya no se busca esta pieza.», con la raya. Quedan abiertos el pictograma del trato, que David propone como dos manos que se estrechan, y si se avisa por correo a quien respondió |
| 152 | ¿Se avisa a quien respondió a un «se busca» y no fue elegido? La abrió David en la sesión de diseño 5 (#41) | David: le parece considerado avisar a quien ha respondido, y entiende que es un correo y que solo hacen falta textos. Fable: sí, y cabe en la regla de «Qué avisos entran». Entran los que salen de un hecho: se cierra un trato con otra persona, o quien organiza cierra sin elegir. Queda fuera el que saldría de una fecha: si se acaba el plazo nadie dispara el correo, y a quien respondió solo le queda la página pública cerrada. No choca con que los correos de quienes no fueron elegidos se borren al cerrarse el «se busca»: el aviso se envía antes. Es alcance nuevo sobre dos tickets ya definidos | «OK», el 15 de diciembre. Dos avisos nuevos, cada uno dentro del ticket del paso que lo dispara: un criterio en el #72, al cerrarse el trato, y otro en el #65, al cerrar sin elegir. Los dos textos se escriben en la sesión de diseño del trato (#57), con los demás correos. Sin medir lo que suma |
| 153 | ¿Qué pictograma lleva «Ya hay trato» en la página pública cerrada? Quedó abierto en la pregunta 151 (#41) | David propuso dos manos que se estrechan. La segunda opinión de interfaz avisó de que a 20 px y con trazo de 2 px se emborronan. Fable las dibujó dos veces: ampliadas se intuyen, y a su tamaño real no se reconocen. Recomendó el visto en círculo | «Manos fuera», el 15 de diciembre. Se queda el visto en círculo, de momento. David avisa de que puede dar a entender a quien lo lee que el trato es suyo, y lo repensará más adelante: está en la lista del #137 |
| 154 | ¿Llevan etiqueta de estado las respuestas a un «se busca» en la vista de quien organiza? Salió en la sesión de diseño 5 (#41) | La ficha de la fila de lista dice que una fila con enlace siempre lleva etiqueta. Fable dibujó las dos opciones: sin etiqueta, con el aval en el texto, y con una etiqueta «Con aval» o «Sin aval». Recomendó la primera, igual que la segunda opinión de interfaz: una respuesta no tiene estado, y el aval es un dato y no un filtro | «Opción 1», el 15 de diciembre: sin etiqueta. Cambia la ficha de `ListRow`, que gana la fila con enlace y sin etiqueta, en la PR de la foto del #41 |
| 155 | ¿En qué sesión se diseña el botón de peligro? La pregunta 127 lo dejaba para la del trato (#57) | Cerrar un «se busca» sin elegir a nadie no se puede deshacer, y avisa por correo a quien respondió: se confirma en su propia pantalla, con ese botón. Fable recomendó adelantarlo al #41, que lo necesita antes | «Sí, entra», el 15 de diciembre, «y se debe informar en el 57». La variante y sus tokens van en la foto del #41. Los valores y las reglas son los de la pregunta 127. Está apuntado en el #57, que lo usa para cancelar un trato |
| 156 | ¿Qué va primero, si al ritmo de hoy no llega todo al 31? Salió en el checkpoint del 15 de diciembre | Fable estimó que llegan con seguridad la hoja, la identidad y el «se busca» público con su respuesta; que el trato de principio a fin está en el filo; y que la gira, el tablón y la demo de dos minutos, probablemente no. Los agentes tienen capacidad de sobra: el freno son las horas de David, sobre todo el diseño. Propuso proteger el camino de Alicante, el criterio 2, por encima de la gira; partir D16 para dibujar ahora solo la consulta sin cobertura; y, porque la revisión externa encontró arreglos en todas las PR a las que se pidió (40 commits en unas 10 PR, casi todos fallos reales), pasarla antes de que la PR llegue a David | «De momento priorizamos el camino de Alicante». Sobre las PR: «siempre que les mando revisión externa se encuentran cosas que cambiar»; y también fallan detalles de diseño, sin ejemplos todavía. Aceptó la propuesta entera con un «sí». Es el D42, el #193, y el E19, el #192. Se revisa el martes 22 |
| 157 | Si alguien presta la pieza gratis mientras hay un «se busca» abierto, ¿se puede dar por cubierta y se cierra el «se busca»? La abrió David en la sesión de diseño 5 (#41) | Hoy no. «Quién la pone» solo admite una banda del cartel o la sala, y decir quién la pone no toca el «se busca», que sigue público y admitiendo respuestas. Fable propuso dos cosas: que cubrir la pieza cierre el «se busca», con la pantalla de confirmar y el correo a quien respondió, y añadir «Alguien de fuera, gratis» a «Quién la pone», porque si se marca una banda su lista de carga le dice que lleve la pieza | La primera, «OK», el 15 de diciembre. La segunda, no: quien organiza dice que la pone su banda si es su amigo, o la otra si es de la otra, y «el caso es que ya no se puedan hacer más ofertas, y que quienes las hayan hecho sean notificados». Como cerrar solo puede hacerlo quien organiza, mientras hay un «se busca» abierto los demás no cambian quién pone esa pieza: eso cambia una regla de la matriz de permisos, que se hace en primer plano antes del #65. Cerrar sin que nadie la ponga deja la pieza «Sin cubrir». Con esto David aprobó las láminas 1, 3, 4, 5 y 7 |
| 158 | ¿Cómo se pide el plan B al publicar un «se busca»? Salió en la sesión de diseño 5 (#41) | Fable dibujó un selector, «Quién la pone si no hay trato», con cada banda, la sala y «Nadie: se toca con otra cosa», que al elegirse hacía aparecer un campo. La segunda opinión de interfaz se apartó: el selector esconde que hay dos clases de plan B, y el campo que aparece después no lo descubre quien usa un lector de pantalla. Propuso dos opciones a la vista, cada una con su campo debajo, aunque cuesta un toque más | David, el 15 de diciembre, eligió la segunda: «menos carga cognitiva, más discoverability». Son dos opciones, «La pone alguien del cartel o la sala» y «Se toca con otra cosa». Debajo de la marcada sale su campo: el selector «Quién la pone» o el campo «Con qué se toca». Al llegar no hay ninguna marcada |
| 159 | ¿Cómo ve quien organiza un «se busca» vencido que sí tuvo respuestas? Salió en la sesión de diseño 5 (#41) | «Nadie respondió» sería falso, y la tabla de estados no tiene palabra para ese caso. Fable dibujó un aviso en vez de una etiqueta: «Se acabó el plazo sin trato.», con el plan B que entra y las respuestas, que ya no se pueden elegir | «De momento OK», el 15 de diciembre. Queda abierto qué etiqueta lleva esa pieza en la hoja del concierto. Fecha tope: antes de construir el #65 |
| 160 | ¿Dónde va «Enviar otro» en la pantalla del código, en móvil y en tablet? Salió en la revisión de la PR #183. Corrige la 140 | La 140 lo puso bajo el campo, lejos de «Entrar», para que un toque fallado no anulara el código que se está escribiendo. En escritorio las dos acciones van en fila, con la principal primero. Con un solo orden en la página, eso da dos órdenes visuales distintos, y en algún ancho el foco no sigue la lectura: son los criterios 1.3.2 y 2.4.3 de WCAG. Cambiar el orden con CSS no lo arregla. La revisión y la segunda opinión de interfaz propusieron llevar las dos a la barra de abajo, y Fable coincidió: el problema de orden afecta siempre a quien usa teclado, y un toque fallado se arregla pidiendo otro código | «Haz caso al agente», el 15 de diciembre: las dos acciones van en la barra de abajo en móvil y en tablet, «Entrar» y, debajo, «Enviar otro». Escritorio no cambia. Se redibuja en la foto y lo construye el #195 |
| 161 | ¿Qué se hace con los despliegues en rojo del 15 de diciembre? Salió al revisar sus registros el 16. Uno de la API se quedó 15 minutos arrancando en Render sin llegar a estar en marcha, con un commit que solo tocaba documentación; el siguiente desplegó bien. Otros tres acabaron en rojo por `offline-reading.test.ts`, que falla a veces | Esta vez la apuesta es de Claude Opus, no de Fable. El arranque de Render no se repitió y no tiene arreglo en el repositorio. La prueba sí: un ticket para encontrar la causa, que puede estar en la web y no solo en la prueba. Y, ya que un error en producción solo se ve leyendo registros a mano, Sentry y OpenTelemetry después de la demo, antes de que use el producto alguien que no sea David (#137), para no quitar tiempo de agente al camino de Alicante (pregunta 156) | «Quiero un ticket para eso», y «2 tickets para observabilidad: uno con Sentry, y otro con OpenTelemetry». Eligió «tras la demo, antes de usuarios». Son el E20, el #199, el jueves 17; el E21, el #200; y el E22, el #201, que empieza por decidir a dónde van las trazas. Los dos últimos están en el #137 |
| 162 | ¿Cómo se conectan los servidores MCP de Render y de Vercel? Los pidió David el 16 de diciembre, para leer los registros de un despliegue desde la sesión. Ninguno tiene modo de solo lectura: los dos lanzan despliegues y cambian variables de entorno, y el de Vercel enseña sus valores descifrados | Solo en el Mac de David y solo para este proyecto, sin pasar por el repositorio: los agentes en la nube no los ven. Un hook local deja pasar solo las herramientas que leen y para las demás, también las que el proveedor añada mañana, y las que leen secretos. Si un agente desplegara por su cuenta, la CI dejaría de saber qué versión está viva, que es lo que `render.yaml` y `apps/web/vercel.json` evitan | «Solo lectura, en tu Mac». El hook está en `~/.claude/hooks/mcp-solo-lectura.sh`, y lo llama `.claude/settings.local.json`. Ninguno de los dos ficheros está en el repositorio |
| 163 | ¿Cómo van dos acciones en la barra de abajo? Salió al cerrar la sesión de diseño 5 (#41). Corrige la 136 | La 136 las ponía una al lado de la otra, la principal a la derecha, y solo las apilaba si no cabían. La 160 las apiló en la pantalla del código, y el componente y su lámina seguían con el dibujo anterior | David, el 16 de diciembre, vio en Penpot que el cambio no había llegado al resto del sistema de diseño y recordó que lo descartado se elimina, «para evitar malentendidos con agentes». Dos acciones en la barra de abajo van siempre apiladas, con la principal arriba. Cambian el componente, su ficha y su captura, y se borran de Penpot las pantallas del código que dibujó la sesión 4, menos la de escritorio. En escritorio no hay barra de abajo y las dos acciones siguen en fila, como se decidió el 15 de diciembre |
| 164 | ¿Qué dicen los tres estados nuevos de la pantalla del código, y hace falta un aviso para quien pide demasiados códigos seguidos? Salió en la sesión de diseño 5 (#41) | Código incompleto: «Faltan cifras: el código tiene 6.». Fallo de conexión: «No se ha podido entrar. Comprueba la conexión y vuelve a intentarlo.». Bloqueo tras 10 intentos: la frase de David con un título delante, «Demasiados intentos», sin campo ni acciones. Fable propuso además un aviso para quien pasa de 5 códigos en una hora | Aprobados los tres, el 16 de diciembre. El aviso, no: «no debería hacer falta», se evita en el código, y la forma la deciden los expertos. Decidido con eso: mientras se envía, «Enviar otro» está en el estado esperando del botón y no se puede volver a pulsar. Eso evita los envíos por toques repetidos. A quien pida de verdad más de 5 códigos en una hora le sale el aviso de que no se ha podido enviar, que dice «más tarde» |
| 165 | ¿Dice la pantalla del enlace con qué correo se va a entrar? Salió al revisar la PR #183: la foto lo pedía y la API no lo da | Darlo obligaría a decir el correo del dueño a cualquiera que tuviera el enlace, por ejemplo si se reenvía el mensaje. A favor: avisar a quien entra con un correo que no es el suyo. La foto puede quedarse sin esa línea | Sí a quitarla, el 16 de diciembre: es más riesgo que beneficio. La pantalla queda con el título y el botón, en los tres anchos. Los intentos que quedan, que la foto también pide, sí los dará la API: #204 |
| 166 | ¿Qué palabras de estado lleva el trato, y con qué nivel? Salió en la sesión de diseño 6 (#57), al dibujar la página del trato | Esta vez la apuesta es de Claude Opus, no de Fable. La tabla de estados de `04-direccion-visual.md` solo tenía «Sin reconfirmar», «Reconfirmado» y «Cancelado». Claude Opus propuso cuatro: «Cerrado», en calma, mientras el cartel no ha fijado los horarios y todavía no se puede reconfirmar; «Sin reconfirmar», pendiente, desde que hay horarios; «Reconfirmado», resuelto, con el disco con el visto en el color de calma; y «Cancelado», urgente. Claude Opus y la revisión de interfaz propusieron que, para quien alquila, «Cancelado» fuera en calma, porque la etiqueta urgente dice «hay algo que hacer ya» y a quien alquila no le queda nada por hacer | Valen las cuatro palabras, el 17 de diciembre. «Cancelado» va en urgente también para quien alquila. David: «un cancelado para quien alquila, como mínimo, implica dejar de ganar dinero; y además rehacer su vida personal, porque el día X a la hora Y se comprometió a estar en Z, y estar al tanto de su pieza para recogerla al terminar… si le decimos "calma" me parece un poco desconsiderado». Matiza la tabla de `04-direccion-visual.md` sin reabrirla: «Hay trato, a falta de reconfirmar» se parte en «Cerrado», sin horarios, y «Sin reconfirmar», con horarios. Va en la foto de la página del trato |
| 167 | ¿Dónde va la acción en escritorio cuando la pantalla es larga y la acción depende de un aviso de arriba? Salió en la sesión de diseño 6 (#57), con la página del trato en «Sin reconfirmar» | Esta vez la apuesta es de Claude Opus, no de Fable. «Los tres anchos» dice que en escritorio el botón va debajo del formulario. En la página del trato, de 1368 px de alto, «Reconfirmar» quedaba unos 600 px por debajo de lo que se ve al llegar, lejos de la frase que lo pide («Reconfirma antes del jueves 17…»). La revisión de interfaz y Claude Opus propusieron ponerlo justo debajo de esa frase, en escritorio, y dejar el resto de la página debajo | Sí, el 17 de diciembre. Y sobre la regla: «no es una regla, es una solución de compromiso (heurística, rule of thumb…) que hemos tomado para avanzar rápido y dejar tablet y escritorio apañados; si es necesario hacer excepciones que mejoran la UX y son baratas, las hacemos» |
| 168 | ¿Cómo se ordena la página del trato? Salió en la sesión de diseño 6 (#57). David, al ver las primeras láminas: «resultan abrumadoras; está claro que la información que se muestra es crítica, pero la falta de jerarquía es bastante mind freezing» | Esta vez la apuesta es de Claude Opus, no de Fable. Tres niveles. Uno, lo que toca, para cada parte y en cada estado: la etiqueta, una frase con el trato en sus términos («Llevas tu pantalla de bajo… Cobras 40 € en mano»; para quien organiza, lo que paga cada banda) y la única acción. Dos, para el día, solo cuando hay horas: las horas de entrega y recogida, la dirección y el teléfono de la otra parte; es lo único en grande. Tres, todo lo acordado (especificaciones, reparto, «el que rompe paga», aval y quién aceptó y cuándo), en texto normal. Claude Opus propuso ponerlo en una página aparte, reutilizando la fila con enlace; la revisión de interfaz prefería un desplegable en la misma página. La revisión de interfaz añadió una condición: lo que compromete no se esconde antes de aceptar; en la pantalla de aceptar las condiciones siguen a la vista | Vale la jerarquía de tres niveles, el 17 de diciembre. Preguntó qué era más caro de construir. La página aparte es una ruta nueva: la ruta y su prueba, otra vez la comprobación de que solo la ven las dos partes, entrar en la lectura sin cobertura del criterio 7, y una pantalla más en la foto. El desplegable es el `<details>` del navegador: se abre con teclado y lo anuncia el lector de pantalla sin lógica propia, va en la misma página y se lee sin cobertura; lo que cuesta es diseñar un componente nuevo. Decidido: un desplegable en la misma página. Nace en la vista del trato y solo pasa al paquete de componentes cuando otra pantalla lo use Después, al ver el desplegable como una fila de lista: «"Todo lo acordado" se me queda pequeño y poco affordance». Se compararon dos aspectos: A, una caja a todo el ancho con el borde y el radio de los campos de texto, el título al tamaño de los títulos de sección y la flecha de 24 px, que al abrirse enseña lo acordado dentro de la misma caja; y B, un botón secundario a todo el ancho con verbo, «Ver todo lo acordado» y «Ocultar lo acordado». La revisión de interfaz prefería la A: un botón promete una acción, y el lector de pantalla ya anuncia «desplegado» o «contraído». David: «prefiero la A, completamente». |
| 169 | ¿Elegir una respuesta es también aceptar el trato por el cartel? Salió en la sesión de diseño 6 (#57), al dibujar elegir una respuesta | Sí. Por el cartel firma solo quien organiza (ADR 0001), y el T1 ya dice que quien organiza elige y quien respondió cierra el trato. Elegir es un solo paso, y guarda quién aceptó y cuándo. Lo que implica: la pantalla de elegir dice que el trato queda registrado a su nombre, como la de aceptar | «Sí, elegir es aceptar», el 17 de diciembre |
| 170 | ¿De dónde salen el nombre y el teléfono de cada parte en el trato? Salió en la sesión de diseño 6 (#57): el plan dice que el teléfono es un dato del trato, y ninguna pantalla lo pedía. La respuesta a un «se busca» no pide ni nombre ni teléfono | Quien organiza no escribe nada: el trato usa el «A quién llamar» de la hoja, que ya tiene nombre y teléfono, y la pantalla de elegir dice que quien alquila lo verá. Quien alquila escribe su nombre y su teléfono al aceptar. El teléfono es obligatorio, porque el día del concierto quien organiza lo necesita | «Usar "A quién llamar" de la hoja», el 17 de diciembre |
| 171 | ¿Qué salidas tiene cada parte entre que quien organiza elige una respuesta y quien alquila acepta? Salió en la sesión de diseño 6 (#57). En ese hueco aún no hay trato, y cancelar (#78) no lo cubre. La matriz de permisos ya deja retirar la elección a quien organiza, pero ningún ticket lo pedía, y a quien alquila le dice que «le basta con no aceptarlo» | Claude Opus propuso primero no poner ninguna: si quien alquila no acepta, se espera a la fecha límite y entra el plan B. La revisión de interfaz pedía un «No puedo»: sin él, quien organiza solo recibe silencio y retira a ciegas. David preguntó por qué lo necesitaría quien alquila. Claude Opus: entre responder y que lo elijan puede cambiarle la situación, y en el trato se entera de condiciones que no vio al responder, como la hora de recogida, el pago repartido o quién paga si algo se rompe. El aviso no es para quien alquila: es para que quien organiza no espere en silencio | «Ese silencio no es aceptable, sobre todo para quien organiza. Vamos a ponerle ambas salidas», el 17 de diciembre. Quien alquila puede decir que no puede, y a quien organiza le llega un correo para elegir otra respuesta. Quien organiza puede retirar la elección, y a quien alquila le llega un correo: «Sí, un correo al retirar». Los correos del trato pasan de ocho a diez. Lo que cambia en la matriz de permisos va en una PR de especificación de David: una acción nueva para quien responde en el estado elegido, y el porqué de las filas que dicen «le basta con no aceptarlo» |
| 172 | ¿Llevan un aviso con visto los estados «ya no está disponible» y «plazo vencido» de aceptar el trato? Salió en la sesión de diseño 6 (#57) | No: texto suelto bajo el título, sin caja ni pictograma. El visto dice «salió bien», y aquí no hay nada que celebrar ni ninguna acción. La revisión de interfaz coincide | «Me parece muy contradictorio dar un "no" (un plazo vencido también lo es) con un "visto"», el 17 de diciembre |
| 173 | ¿Cómo se retira la elección? Salió en la sesión de diseño 6 (#57). David, al ver la lámina 3: «"retirar la elección" apenas se ve, y aunque realmente es un enlace, conceptualmente es una acción» | Claude Opus lo había dibujado como enlace, y la ficha del enlace ya dice que una acción en la misma pantalla va en un botón: fue un error del dibujo. Propuso un botón secundario sin confirmar, porque lo principal en esa pantalla es esperar. El riesgo: un toque sin querer manda a quien alquila un correo que no se deshace | «Secundario, con pantalla de confirmar», el 17 de diciembre. El botón secundario lleva a «¿Retirar la elección?», con la consecuencia y un botón principal. No es de peligro, porque quien organiza puede volver a elegir. Después David preguntó por qué no es rojo, si es irreversible. Claude Opus: no se pierde nada, porque la respuesta sigue y se puede volver a elegir; lo único que no se deshace es el correo a quien alquila, y si eso contara, el rojo se gastaría en cada acción que avisa a otra persona, y el fallo no podría quedarse en la pantalla de confirmar, porque la pregunta 127 no deja el rojo junto al ámbar. David: «Ok, lo dejamos como está» |
| 174 | ¿Lleva un enlace o un botón a una pantalla de confirmar? Salió en la sesión de diseño 6 (#57), a raíz de la pregunta 173. «No puedo llevarla», «Cancelar el trato» y, en la foto del #41, «Cerrar el «se busca» sin elegir» eran enlaces que llevan a su pantalla de confirmar | Claude Opus recomendó dejarlos como enlaces: llevan a otra página, como pide la ficha del enlace, y uno discreto evita que una acción grave compita con la principal | «Sí, botones secundarios», el 17 de diciembre. Todo lo que acaba en una acción es un botón, aunque pase antes por una pantalla de confirmar. Cambian la ficha del enlace y la foto del #41: «Cerrar el «se busca» sin elegir» pasa a botón secundario. Se redibuja en esta sesión y va en la PR de su foto Redibujado el 18 de diciembre en su sitio, en la página del #41 del fichero de diseño, por decisión de David: el enlace pasa a botón secundario dentro de las cinco pantallas que lo llevaban (con respuestas en móvil, tablet y escritorio; sin respuestas; y fallo al cerrar). Conservan sus identificadores, así que el registro de la ficha del #41 sigue valiendo. |
| 175 | ¿Dónde se dice que «No puedo llevarla» ha fallado? Salió en la sesión de diseño 6 (#57), después de que David bocetara el fallo de retirar la elección en su propia pantalla de confirmar (pregunta 173) | Claude Opus recomendó volver a la pantalla de aceptar con el aviso de error, como el cierre del «se busca» del #41: la pantalla de confirmar lleva el botón de peligro, y la pregunta 127 no deja el rojo en la misma pantalla que el ámbar | «En la propia pantalla, creo que es una excepción aceptable: Juan quiere avisar y es destructivo, pero no puede y hay otra persona implicada», el 17 de diciembre. Es una excepción a la pregunta 127 solo para este fallo: el aviso de error, la consecuencia y el botón de peligro para reintentar. El cierre del #41 no cambia |
| 176 | ¿Qué pasa cuando quien organiza cambia una hora de entrega o de recogida después de la reconfirmación? Salió en la sesión de diseño 6 (#57), al escribir el correo «Cambio de horario» | Claude Opus propuso primero que el correo solo avisara, con la nueva hora y el teléfono de quien organiza. David: con media hora es pasable, pero con dos o tres horas, o si la pasan a la mañana, quien alquila puede no poder. Claude Opus propuso entonces que todo cambio devuelva el trato a «Sin reconfirmar», sin umbral (el producto no sabe cuánto cambio le vale a cada uno) y sin cancelar por silencio (el cambio lo provoca quien organiza, a menudo con poco margen; cancelar la víspera haría más daño). Quien alquila reconfirma la nueva hora, o dice que no puede y el trato se cancela con el camino que ya existe. Reutiliza la reconfirmación y el «no puedo»; lo nuevo es la vuelta a «Sin reconfirmar» | «Sí: el problema es del organizador, no del que alquila», el 17 de diciembre. Un cambio de hora después de reconfirmar devuelve el trato a «Sin reconfirmar» y el correo «Cambio de horario» pide reconfirmar la nueva hora. No cancela si no contesta: quien organiza ve «Sin reconfirmar» y llama |
| 177 | ¿Qué dice el asunto de los correos del trato? Salió en la sesión de diseño 6 (#57), al revisar los textos de los diez correos | Claude Opus había escrito un asunto distinto por correo, que decía lo que había pasado («Trato cerrado: tu pantalla de bajo, el sábado 19 en La sala»). David pidió que el asunto remitiera al trato: «bookliner», la persona de contacto y lo acordado y dónde. Claude Opus señaló que un asunto fijo por trato agrupa los correos en una conversación, pero esconde qué ha pasado. David: «me parece bien que el asunto remita no solo al trato, sino a cada una de sus etapas». Claude Opus puso la etapa delante de la pieza para que se lea en el móvil, donde el asunto se corta | Aprobado por David el 17 de diciembre, con los textos de los diez correos. El asunto es «bookliner - », el nombre de la otra parte, dos puntos, la etapa y, tras «·», la pieza, la sala y el día. Por ejemplo, «bookliner - Ana: Trato cerrado · pantalla de bajo, La sala, sábado 19». A quien alquila y a quien respondió, el nombre es el de la persona de contacto de la hoja. A quien organiza, el de quien alquila desde que acepta; antes no se sabe y va sin nombre: «bookliner - Respuesta nueva · pantalla de bajo, La sala, sábado 19». Los correos son de texto, sin saludo ni firma; los textos están en la lámina 6 de la página de la sesión 6 del fichero de diseño |
| 178 | ¿Se le dice a quien alquila que existe un plan B? Salió en la sesión de diseño 6 (#57), al revisar la página del trato | La página del trato en «Sin reconfirmar» decía «Si no, el trato se cancela y entra el plan B», y el correo «Toca reconfirmar», lo mismo. David: a quien alquila le es irrelevante que exista un plan B, porque es solo una salida para quien organiza y las bandas implicadas; le basta con saber que hay una fecha límite. La página pública del «se busca» ya no enseña el plan B | Decidido por David el 18 de diciembre. Lo que lee quien alquila no nombra el plan B: dice la fecha límite y que, si no reconfirma, el trato se cancela. El plan B solo aparece en lo que lee quien organiza. Corregido en la lámina 5 (móvil, tablet y escritorio) y en el correo «Toca reconfirmar» |
| 179 | ¿Qué pide el formulario «Fijar los horarios», y qué puede hacer quien organiza después? Salió en la sesión de diseño 6 (#57), al dibujar fijar los horarios y reconfirmar (lámina 8) | Fable apostó por tres campos, los tres obligatorios: «Entrega a las», «Recogida a las» y «Reconfirmar hasta el», que es un día entero. No pide prueba de sonido, concierto ni final, aunque el #74 los nombraba: la página del trato aprobada solo enseña a quien alquila la hora de entrega y la de recogida, que es lo que reconfirma. El plazo no trae valor por defecto; debajo dice para qué sirve: el último día en que el plan B todavía puede entrar. Reconfirmar es un toque, sin pantalla de confirmar. Después de fijar los horarios, quien organiza no tiene acción principal: «Cambiar los horarios» es un botón secundario en la barra. Un cambio de hora después de reconfirmar usa el mismo formulario sin el campo del plazo (pregunta 176): a quien organiza le dice «Si no contesta, llámalo» y a quien alquila «Reconfirma la nueva, o cancela el trato si no puedes». A quien alquila, el trato cancelado por no reconfirmar no le nombra el plan B (pregunta 178) | Aprobado por David el 18 de diciembre («doy por bueno todo lo demás»), con una corrección: en tablet los dos campos de hora van juntos, no uno en cada media columna. Cierra para el diseño la decisión abierta «plazo de reconfirmación por defecto» de 03-solucion.md: no hay valor por defecto. Toca el #74. Está en la lámina 8 de la página de la sesión 6 del fichero de diseño |
| 180 | ¿Cómo dice un error el campo de fecha y hora, y cómo se ve una hora sin poner? Salió en la sesión de diseño 6 (#57), con el formulario «Fijar los horarios» | El componente de fecha y hora (DateTime) solo tenía fecha vacía, fecha rellena y hora rellena. Fable propuso lo mismo que ya hace el campo de texto: el mensaje de error debajo de su campo («Pon la hora de recogida.», «Elige un día entre hoy y el sábado 19, el del concierto.»), y la hora vacía con la pista «hh:mm». El fallo al guardar va en el aviso de arriba, como en el resto de formularios | Aprobado por David el 18 de diciembre. El estado de error y la hora vacía se añaden al componente en la foto del #57 |
| 181 | ¿Cómo se cancela un trato en pantalla? Salió en la sesión de diseño 6 (#57), al dibujar cancelar el trato (lámina 9) | Fable apostó por una sola pantalla de confirmar para las dos partes, la misma de «No puedo llevarla», con el botón de peligro: «¿Cancelas el trato?» y «No se puede deshacer.». Cada parte lee lo suyo: a quien alquila, que se avisará a quien organiza y que ya no tendrá que llevar la pieza; a quien organiza, que se avisará a quien alquila y que entra el plan B, con su nombre. Las dos dicen «Queda escrito que lo cancelaste tú y cuándo»: el producto ya guarda ese dato (pregunta 38) y se le dice a quien cancela antes de que lo haga. No se pide motivo, y la pantalla no distingue una cancelación tardía: el trato ya guarda quién y cuándo. Quien cancela vuelve a la página del trato, que dice «Cancelaste el trato el…» y que la otra parte ya lo sabe; quien organiza conserva «Publicar otro «se busca»» | Aprobado por David el 18 de diciembre, sin cambios. Toca el #78. Está en la lámina 9 de la página de la sesión 6 del fichero de diseño |
| 182 | ¿Cómo se marca el resultado, y quién ve lo que marca cada parte? Salió en la sesión de diseño 6 (#57), al dibujar marcar el resultado (lámina 10) | Fable apostó por marcarlo en la propia página del trato, desde el día siguiente al concierto: desaparecen las horas, «Para el día» y «Cancelar el trato», y queda la pregunta «¿Cumplió el cartel con lo acordado?» o «¿Cumplió [quien alquila] con lo acordado?», con una línea que dice qué es cumplir para cada parte. Dos opciones y un botón, «Sí, cumplió», «No, falló» y «Marcar el resultado», sin pantalla de confirmar: como no se puede cambiar después, elegir y luego enviar evita el toque por error. No hay palabra de estado nueva: la etiqueta sigue en «Reconfirmado». Después de marcar, la página dice qué se marcó y cuándo, sin botón. Sobre quién lo ve: el #75 solo decía que no se enseña a terceros; Fable propuso prometer además que la otra parte tampoco lo ve («Ana no lo ve, ni nadie de fuera»), porque quien teme que el otro lo lea marca «cumplió» para no meterse en líos y el dato no vale nada. El coste: si un día se enseña reputación calculada con estos datos, la promesa obliga a avisar y a aplicar la regla nueva solo a los tratos nuevos. La alternativa era «No se enseña a nadie de fuera del trato», que no promete nada sobre la otra parte | Aprobado por David el 18 de diciembre, con la primera frase: la pantalla promete que la otra parte no lo ve. Toca el #75. Está en la lámina 10 de la página de la sesión 6 del fichero de diseño |
| 183 | ¿Se recoge por qué falló un trato? La abrió David el 18 de diciembre, al aprobar la lámina 10 | `03-solucion.md` dejaba abierto «qué se pregunta a cada parte al marcar el resultado», con la apuesta «si la otra parte cumplió, sin más detalle». David: «aunque no haya reputación en el MVP, sí que necesitamos recoger los datos desde el principio; y uno de ellos debería ser el o los motivos de incumplimiento de trato, tanto del que alquila como de la organización». Fable propuso cómo: al marcar «No, falló» aparecen debajo los motivos, como casillas, porque puede haber más de uno, con al menos uno obligatorio; y un campo de texto opcional, porque la lista cerrada es una hipótesis y el texto libre dice qué motivos faltan. Cada parte tiene su lista. Sobre el cartel: no pagaron lo acordado, devolvieron la pieza dañada, no había nadie a la hora de entregar o de recoger, otro motivo. Sobre quien alquila: no trajo la pieza, llegó tarde, la pieza no era como la describió, la pieza no funcionaba bien, otro motivo. Los motivos siguen la misma promesa de la pregunta 182: no los ve la otra parte ni nadie de fuera | Que se recogen los motivos, de las dos partes y desde el principio, lo decidió David el 18 de diciembre. Las dos listas y el texto opcional, aprobados por David el mismo día, con un cambio de redacción de Fable para que quepa en móvil: «No estaban a la hora acordada» en vez de «no había nadie a la hora de entregar o de recoger». Cierra la decisión abierta de `03-solucion.md`. Las cancelaciones siguen sin pedir motivo, «de momento» (pregunta 181): queda como decisión abierta, con fecha tope antes de abrir el producto a desconocidos, y está en el #137. Toca el #75: el resultado «falló» guarda sus motivos y el texto. Está en la fila 4 de la lámina 10 de la página de la sesión 6 del fichero de diseño. |
