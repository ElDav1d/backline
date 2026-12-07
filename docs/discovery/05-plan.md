# El plan

Cómo se construye backline (nombre provisional) antes del 31 de diciembre de 2026: calendario, alcance medido y recortado, stack, identidad y avisos, regla de aprendizaje, sistema de diseño, entorno de agentes y tickets. Parte de `03-solucion.md` y de `04-direccion-visual.md`, que no se reabren salvo que una decisión técnica lo obligue. Cuando ocurre, se dice aquí y lo decide David.

- **Fecha:** sesión 2b, empezada el 7 de diciembre de 2026.
- **Método:** preguntas a David, de una en una, con Fable (un agente de IA, Claude Fable 5.2) como entrevistador. En cada pregunta Fable hace una apuesta para que David la acepte o la corrija. Antes de preguntar, Fable comprobó en fuentes primarias lo que el plan no puede dar por sabido.
- **Fuente:** una sola persona, David.
- **Estado:** en curso. Este documento se escribe mientras avanza la entrevista.

## Hasta dónde ha llegado la sesión

| Bloque | Estado |
|---|---|
| Lectura de la discovery, del glosario y de los ADR | Hecho |
| Comprobación de versiones, planes gratuitos, Figma y Claude Code | Hecho. Está en «Hechos comprobados» |
| 1. Calendario, capacidad y doble vía | En curso: pregunta 26 |
| 2. Medir y recortar | Pendiente |
| 3. Stack y arquitectura | Pendiente |
| 4. Identidad y avisos | Pendiente |
| 5. Regla de aprendizaje | A medias: decidido el papel de David en el front (pregunta 25). Falta Python |
| 6. Sistema de diseño y Figma | Pendiente |
| 7. Entorno de agentes | Pendiente |
| 8. Configuración, especificación y tickets | Pendiente |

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

### Versiones actuales

Comprobado en el registro de npm, en PyPI y en endoflife.date. Es la última versión estable publicada, no la elegida.

| Lado | Paquete | Última estable | Aviso |
|---|---|---|---|
| Web | React | 19.3.1 | |
| Web | TypeScript | 7.0.2 | La 7.0 salió el 8 de julio de 2026 con el compilador nativo y sin API estable para herramientas hasta la 7.1. Secundario: typescript-eslint todavía necesita TypeScript 6 al lado |
| Web | Vite | 8.4.1 | |
| Web | Vitest | 5.1.2 | Sin comprobar que el complemento de Storybook admita la 5 |
| Web | Storybook | 11.0.3 | La 11 es reciente: en octubre aún era alfa. La línea anterior es la 10.6 |
| Web | Playwright | 1.65.2 | |
| Web | ESLint | 10.16.0 | |
| Web | typescript-eslint | 8.74.0 | |
| Web | Prettier | 3.10.2 | |
| Web | React Router | 8.5.3 | |
| Web | vite-plugin-pwa | 2.0.0 | |
| Web | axe-core | 4.14.1 | |
| Web | Style Dictionary | 5.8.0 | |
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
| Límite de lecturas | Asientos View y Collab, en cualquier plan: 20 llamadas al mes. Asientos Dev y Full en Professional: 200 al día y 10 por minuto. En Starter no hay asientos Dev ni Full |
| Qué cuenta para el límite | Las herramientas que leen. Están exentas las que escriben, y Figma nombra cuatro como ejemplo: `create_new_file`, `generate_figma_design`, `add_code_connect_map` y `whoami`. La herramienta general de escritura, `use_figma`, no está en esa lista de ejemplos |
| Qué puede crear `use_figma` | Páginas, marcos, componentes, variantes, variables, estilos y texto, con auto layout |
| Qué no puede | Añadir imágenes por sí sola. Usar tipografías que solo están instaladas en el ordenador: tienen que estar subidas a la cuenta de Figma |
| Capturas | `get_screenshot` y `download_assets` son lecturas: cuentan para el límite |
| Precio del asiento en Professional | Full, 16 dólares al mes. Dev, 12 dólares al mes. Sin comprobar si es el precio con pago mensual o con pago anual |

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
| Cloudflare | 100.000 peticiones al día en Workers. Los ficheros estáticos son gratis y sin límite | 10 ms de CPU por petición. Sin comprobar que Python en Workers admita un controlador de PostgreSQL |
| Resend, correo | 3.000 correos al mes, 100 al día, 3 dominios | Sin un dominio propio verificado solo entrega a la dirección de la cuenta |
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

### Hitos

David los aceptó «como punto de partida» en la pregunta 24. Si caben lo dice la estimación, y entonces se corrigen aquí.

| Hito | Fecha | Se comprueba con |
|---|---|---|
| Tickets publicados | Martes 8 | La especificación y los tickets están en GitHub Issues |
| Entorno listo | Jueves 10 | Una sesión de fondo abre sola un PR con la CI en verde, en TypeScript y en Python |
| Esqueleto desplegado | Sábado 12 | Una dirección pública con web, API y base de datos. La migración la aplica el pipeline |
| Bases del sistema de diseño | Lunes 14 | Tokens en dos capas con los dos temas, y los primeros componentes con sus historias |
| La hoja cabe | Jueves 17 | Crear la hoja, las bandas, las piezas, quién pone cada una y la lista de carga |
| Del «se busca» al trato | Martes 22 | Publicar, responder sin identificarse, elegir, identificarse y cerrar |
| Núcleo completo | Domingo 27 | Reconfirmación, resultado, lista de conciertos, sin cobertura y el concierto de ejemplo |
| Congelación | Lunes 28 | Desde aquí solo arreglos, revisión de accesibilidad a mano y ensayo de la demo |
| Demo | Jueves 31 | Los diez criterios de `03-solucion.md` |

- **El margen son tres días.** Del 28 al 30 se arregla, no se construye.
- **El 24 y el 25 no cuentan.** Si un hito anterior se retrasa, no se recupera en esos dos días.

### Doble vía, primer reparto

Es el reparto de la pregunta 24. El definitivo sale del desglose de tickets.

| Semana | Vía de fondo: agentes | Primer plano: David y Fable |
|---|---|---|
| Del 7 al 13 | Entorno de agentes, CI, esqueleto y despliegue | Cerrar esta sesión, cuentas de alojamiento, prueba de Figma, tokens y primeros componentes |
| Del 14 al 20 | Paquete del sistema de diseño, API de la hoja y del «se busca», pantallas de la hoja | Diseño de la hoja, del «se busca» y del trato. Tickets de David. Revisión de PRs |
| Del 21 al 27 | Trato, reconfirmación, resultado, lista de conciertos y consulta sin cobertura | Diseño de lo que quede y de la tarjeta del «se busca» |
| Del 28 al 31 | Solo arreglos | Accesibilidad con teclado y lector de pantalla, ensayo y demo |

La regla que ordena los tickets: en todo momento hay trabajo de fondo que no depende de lo que se está diseñando o decidiendo en primer plano.

## Estimación y alcance cerrado

Pendiente.

## Stack y arquitectura

Pendiente: es el bloque 3 y se pregunta pieza a pieza.

### Hipótesis de trabajo para estimar

No está decidida. David hizo notar en la pregunta 25 que nadie había propuesto todavía un framework, ni de front ni de Python. La estimación del bloque 2 necesita suponer algo, y es esto. Lo fijado por David es React con TypeScript, Python, PostgreSQL y monorepo; lo demás es apuesta de Fable.

| Pieza | Hipótesis | Dónde se decide |
|---|---|---|
| Aplicación | React 19 con TypeScript y Vite, como aplicación de una sola página instalable. Sin Next.js ni otro framework con servidor de Node | Bloque 3 |
| Rutas y datos en el front | React Router y TanStack Query, con la caché guardada en el dispositivo para consultar sin cobertura | Bloque 3 |
| Estilos | CSS con los tokens como propiedades personalizadas. Sin librería de estilos en tiempo de ejecución | Bloque 6 |
| Sistema de diseño | Un paquete propio en el monorepo, con Storybook y sus tests de interacción y de accesibilidad | Bloque 6 |
| API | FastAPI sobre Python 3.14, con Pydantic para los datos de entrada y de salida | Bloque 3 |
| Acceso a datos | psycopg con SQL escrito a mano, sin ORM. Migraciones escritas a mano con Alembic | Bloque 3 |
| Páginas públicas | El «se busca» y el tablón, como HTML que sirve el propio backend con plantillas, con sus etiquetas para la vista previa y sin JavaScript | Bloque 3 |
| Contrato entre los dos lados | Los tipos de TypeScript se generan del esquema OpenAPI que publica FastAPI | Bloque 3 |
| Tests | Vitest y Playwright en el front, pytest en el backend | Bloque 7 |
| Formato, lint y tipos | Prettier, ESLint y `tsc` en el front. Ruff y un comprobador de tipos en el backend | Bloque 7 |
| Monorepo | Dos aplicaciones y un paquete, con pnpm para el front y `uv` para Python. Sin Nx ni Turborepo | Bloque 3 |
| Base de datos | PostgreSQL 18, gestionado en producción y en Docker en local y en la CI | Bloque 3 |
| Despliegue | Un solo servicio que sirve la API, las páginas públicas y la aplicación | Bloque 3 |

## Identidad y avisos

Pendiente.

## Regla de aprendizaje

### El front

Decidido en la pregunta 25. David: «me parece ok».

- **Lo implementan los agentes,** desde la foto del contrato y las historias de Storybook.
- **David dirige y revisa.** Dirige el diseño, aprueba cada foto del contrato, revisa cada PR de interfaz y hace la revisión de accesibilidad con teclado y lector de pantalla.
- **Una excepción: el componente de referencia.** El primer componente del paquete se hace en primer plano, con David. Fija el patrón que los agentes copian en los demás: cómo consume los tokens semánticos, cómo queda abierto a la extensión sin abstraer de más y cómo es una historia por estado con sus tests.
- **Por qué la asimetría con Python.** En el front David juzga en minutos lo que entrega un agente. En Python todavía no, y revisar lo que no sabría escribir ni se lo enseña ni le deja defenderlo.

### Python

Pendiente: es el bloque 5.

## Sistema de diseño y flujo de Figma

Pendiente.

## Entorno de agentes y su deuda

Pendiente.

## Tickets

Pendiente.

## Riesgos para el 31 de diciembre

Pendiente. Los que ya se ven antes de preguntar:

| Riesgo | De dónde sale |
|---|---|
| Diseñar en Figma conversando puede exigir un plan de pago | La escritura por MCP no aparece en el plan gratuito |
| El servicio gratuito tarda un minuto en despertar | Una demo de dos minutos y un «se busca» abierto por un desconocido no aguantan esa espera |
| Sin dominio propio no hay correo a terceros | El proveedor de correo gratuito solo entrega a la dirección de la cuenta |
| Nada impide por norma un push a `main` | El repositorio es privado en un plan sin reglas de rama |
| Varias piezas del stack acaban de cambiar de versión mayor | TypeScript 7, Storybook 11, Vitest 5 y PostgreSQL 19 |

## Rastro de la entrevista

Continúa la numeración de `04-direccion-visual.md`.

| # | Pregunta | Apuesta de Fable | Qué dijo David |
|---|---|---|---|
| 23 | ¿Cuál es tu disponibilidad real, día a día, hasta el 31? | Tres horas los laborables, nada del 24 al 27, los fines de semana como margen: unas 44 horas | Mucho más. Todos los días salvo los festivos de Navidad, y entre 6 y 8 horas diarias si otras obligaciones no le interrumpen. La apuesta se quedó en menos de la mitad |
| 24 | ¿Son estos los hitos y el margen? | Tickets publicados el 8, entorno listo el 10, esqueleto desplegado el 12, núcleo completo el 27, congelación el 28 y demo el 31. El 24 y el 25, libres. Se planifica con 5 horas diarias | «Sí, como punto de partida». Y una objeción al reparto de las dos vías: Fable hablaba todo el rato de los tickets de Python de David y no decía qué pasa con el front |
| 25 | En el front, ¿diriges el diseño y revisas, y solo tecleas el componente de referencia? | Sí. Los agentes implementan desde la foto del contrato y David revisa cada PR de interfaz. El primer componente se hace en primer plano, para que el patrón que copian los agentes sea el suyo | «Me parece ok». Y otra objeción: no se había hablado del stack de front ni del de Python, y Fable no había propuesto ningún framework. Fable dejó escrita su hipótesis de trabajo, sin decidir, para poder estimar |
| 26 | ¿Con qué suscripción y con qué modelo corren las sesiones de fondo? | Con la suscripción de David y un modelo más barato que el de primer plano, dos sesiones a la vez. El gasto real por ticket se mide en los primeros y decide si se sube a tres | Pendiente |
