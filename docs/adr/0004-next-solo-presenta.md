# Next.js solo presenta, y FastAPI es el único servidor de datos

David fijó React con TypeScript en el front y Python en el backend. La web de backline es Next.js, pero sin lógica de negocio, sin acceso a la base de datos y sin acciones de servidor: todo dato pasa por la API de FastAPI. Next.js renderiza en servidor lo público, que son el «se busca» y el tablón. Las pantallas con sesión leen de la API desde el navegador.

Lo decidimos así por las páginas públicas. Tienen que encontrarse en buscadores y verse bien al compartir el enlace, y David quiere aprovechar el renderizado en servidor para eso. Con Next.js esas páginas usan los mismos componentes que el resto, con sus historias de Storybook, y la imagen que se ve al compartir la genera el propio framework. El reparo habitual contra Next.js, que esconde el servidor, aquí no aplica: el servidor es FastAPI y Next.js no decide nada.

## Opciones consideradas

- **Una aplicación de React sin servidor de Node, con las páginas públicas servidas por el backend con plantillas.** Fue la primera apuesta de Fable. Es un solo despliegue, la página pública pesa lo mínimo y leer sin cobertura es sencillo. A cambio, las páginas públicas quedan en otra tecnología, fuera de los componentes y de Storybook, y la imagen para compartir hay que construirla en Python.
- **Next.js con todo dentro:** acciones de servidor y acceso directo a la base de datos. Contradice el backend en Python que fijó David y deja la lógica repartida entre dos servidores.

## Consecuencias

- Hay dos despliegues, la web y la API, y un nivel más en producción.
- El navegador solo habla con el dominio de la web. Next.js reenvía las llamadas a la API, y así la cookie de sesión es de primera parte.
- Ningún dato privado se renderiza en el servidor de Next.js, para que no pueda quedarse en su caché. Lo que enseña una página pública lo fija una especificación que los agentes no pueden tocar.
- La hoja del concierto no es una página pública: se abre con su enlace y no se ofrece a los buscadores.
- Un guard impide que entren en la web lógica de negocio, acceso a la base de datos o acciones de servidor.
- Leer sin cobertura es la pieza de más riesgo con Next.js. Se prueba la primera, sobre el esqueleto. Si guardar las páginas ya visitadas no resulta fiable, la consulta sin cobertura se hace con una sola página estática que lee lo guardado en el dispositivo.
- La página pública lleva más JavaScript que una hecha con plantillas. Se limita con un presupuesto de peso que mide la CI.
- El lint obliga a TypeScript 6: las herramientas de lint no admitían TypeScript 7 el 7 de diciembre de 2026.
