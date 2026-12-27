# Las pruebas

Cómo se prueba en este repositorio. La estrategia se decidió en `docs/discovery/05-plan.md`, sección «Cortes verticales y pruebas de fuera adentro».

## De fuera adentro

- **La prueba de fuera se escribe antes que el código.** Sale de los criterios de aceptación del ticket, y empieza en rojo.
- **Una prueba comprueba lo que se ve desde fuera,** no cómo está hecho por dentro.
- **Terminas cuando la prueba de fuera pasa.**

| Lado | La prueba de fuera | La prueba de dentro, solo donde la lógica es densa |
|---|---|---|
| Web | La de la página, usada como la usa una persona, y la de la ruta, pidiéndole lo que devuelve | Ninguna en el modelo. Solo los componentes UI del paquete tienen pruebas unitarias |
| Servidor | La de la ruta HTTP contra un PostgreSQL de verdad | Pruebas unitarias de las reglas del dominio |
| Sistema | El guion de la demo, en la CI de la PR | |

No hay pruebas por capa por sistema. Una capa tiene pruebas propias cuando la de fuera no alcanza a cubrir sus combinaciones.

## De extremo a extremo

- **Viven en `e2e/`,** fuera de las dos aplicaciones, y prueban el sistema entero con Playwright.
- **Las de `e2e/tests/` corren tras cada despliegue,** contra lo desplegado. En la PR solo se comprueban su formato y sus tipos. Cómo se despliega está en `docs/agents/server/deploy.md`.
- **La del guion de la demo, `e2e/demo/demo.test.ts`, corre en la CI de cada PR** que toca la web, el paquete de componentes UI, la API o `e2e/`, y no tras el despliegue. Ejecuta `playTheDemo`, de `e2e/tests/demo-script.ts`, contra un sistema propio. Lo levanta `e2e/playwright.demo.config.ts`: PostgreSQL, una base de datos nueva con las migraciones aplicadas, la API y la web compilada. Correrlo además sobre lo desplegado queda en el #80.
- **Sus dos identidades salen del registro de la API,** que con `MAIL_TO_LOG=true` escribe los correos en vez de enviarlos: el código de la banda, y el enlace del trato, que identifica a quien alquila. El registro queda en `e2e/test-results/api.log`.
- **Si la del guion falla por un fallo del producto,** no se cambia el guion para que pase.
- **Antes de nada, las de lo desplegado despiertan la API,** que en el plan gratuito tarda en torno a un minuto.
- **Localizan igual que las de las páginas de la web:** por rol y nombre accesible, con el valor esperado escrito a mano.
- **En local, el guion se lanza con una sola orden,** desde la raíz: `pnpm --filter e2e test:demo`. Necesita Docker en marcha y los puertos 3000 y 8000 libres, porque levanta y apaga la API y la web. Deja la web compilada en `apps/web/.next`: si después los tipos de `pnpm check:web` fallan por una página que no existe, borra esa carpeta. Las demás, con la API y la web ya levantadas: `WEB_URL=http://localhost:3000 pnpm --filter e2e test`. La primera vez, `pnpm --filter e2e exec playwright install chromium`.

## En la web

La guía completa está en `docs/agents/testing/web/index.md`. Es larga a propósito y no se lee entera: su índice te lleva a la página que toca lo que vas a hacer. Lee al menos la filosofía y las diez reglas de estilo antes de tu primera prueba de una página.

Lo que no se rompe:

- **Se prueba la página de cada dirección.** Sus pruebas viven en un `__tests__/` al lado de su `page.tsx`, en `apps/web/app/`, y pintan esa página, nunca un componente interno. Una ruta, un `route.ts`, tiene su prueba en su propia carpeta, haciéndole la petición: `docs/agents/testing/web/patterns/test-route.md`. Dónde va cada fichero y cómo se llama, en `docs/agents/testing/web/file-organization/index.md`.

- **Se localiza por rol y nombre accesible, nunca por texto.** El texto comprueba contenido. Tampoco se localiza por selector, por clase ni por identificador de prueba. Lo que no se puede localizar así no es accesible, y eso es un fallo del componente, no de la prueba.
- **El código de producto no se toca para poder probarlo.** La única excepción es darle nombre accesible a un elemento que no lo tiene.
- **La red se simula a nivel de HTTP,** contra el contrato de la API. No se sustituye un hook ni un módulo nuestro.
- **Antes de afirmar una convención de pruebas, se lee la guía.** No se deduce de las pruebas que ya existen.
- **El modelo no tiene pruebas unitarias,** tampoco las fechas, las validaciones ni la tabla de estados: lo cubre la prueba de la página, aunque salgan pruebas casi iguales (pregunta 220 del plan).
- **Las vistas se prueban por propiedades,** con una historia por estado. No tienen pruebas unitarias: las cubre la prueba de la página.
- **Un componente UI nace en una vista y se extrae al `ui/` de su recorrido,** con la prueba de la página en verde. Llega al paquete cuando lo usa una segunda pantalla, y entonces recibe sus pruebas unitarias.
- **Cada componente UI** tiene sus pruebas unitarias y, además, una historia por cada estado que tiene, con su prueba de interacción y su comprobación de accesibilidad.

## En el servidor

La guía completa está en `docs/agents/testing/server/index.md`. Es más corta que la de la web y tampoco se lee entera: su índice te lleva a la página que toca lo que vas a hacer.

Lo que no se rompe:

- **La prueba de integración entra por la ruta HTTP** y llega a un PostgreSQL de verdad.
- **Una prueba de ruta comprueba lo que ve quien llama a la API:** la respuesta, una lectura posterior y el correo que salió. Nunca mira una tabla. Lo que no sale por HTTP se comprueba con la consulta del producto que lo lee. Lo que no debe guardarse lo vigila una especificación.
- **El estado se prepara con constructores y factorías.** El constructor monta un objeto del dominio con valores por defecto, la factoría da nombre a los casos que se repiten, y se guarda por el puerto del repositorio. Una prueba nunca escribe SQL.
- **Solo el correo y el reloj tienen una versión de prueba.** No hay repositorios falsos. Fuera del `conftest.py` raíz no se usa `dependency_overrides`, `monkeypatch` ni `unittest.mock`.
- **Las reglas con fechas se prueban con el reloj fijado.** El reloj es un puerto: no se usa `freeze_time` ni ninguna librería que pare el reloj del sistema.
- **Un repositorio no tiene pruebas propias.** Una consulta se prueba por su ruta. Las tres consultas de eventos las comprueba su especificación.
- **Cada migración se ensaya de ida y de vuelta.** No lleva prueba propia. La CI decide por sus sentencias si toca datos, y entonces necesita su fila en la especificación.
- **Las pruebas son síncronas** y usan el cliente de pruebas del framework. No hay complemento asíncrono.
- **Las tablas se vacían antes de cada prueba.** Las migraciones se aplican una vez por sesión. No se envuelve una prueba en una transacción.
- **De un error se comprueban el estado HTTP y su código estable,** nunca el mensaje.
- **Solo hay un `conftest.py`, el de la raíz, y está protegido.** Tus ayudas son funciones normales que la prueba importa.

## Las especificaciones ejecutables

Son cuatro tablas que no escribes tú: la matriz de permisos, las migraciones con datos, lo que enseña la página pública y las consultas de eventos. Tu código tiene que cumplirlas. Lee `docs/agents/specs.md`.

## Lo que no se hace

- **Desactivar una prueba,** o marcarla como fallo esperado, para que la CI pase.
- **Cambiar una prueba para que pase** sin haber entendido por qué fallaba.
- **Sustituir con un doble lo que se quiere probar.**
- **Dar el trabajo por terminado con las pruebas en rojo.**

## Cuando una prueba falla y crees que tiene razón el código

Puede pasar. No la cambies por tu cuenta si viene de un criterio del ticket o de una especificación: déjalo comentado en el ticket, con lo que has visto, y ponle la etiqueta `agent-stuck`.
