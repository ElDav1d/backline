# El código en inglés, con una traducción fija del glosario

El código de backline se escribe en inglés: nombres de variables, funciones, tablas, rutas de la API, tests y commits. El glosario, la documentación y los tickets siguen en español, igual que todo lo que lee una persona que usa el producto: los textos de la interfaz, las direcciones públicas y los correos.

Cada término del glosario tiene un solo nombre en el código, que está escrito en la sección «En el código» de `GLOSSARY.md`. Ese nombre es el único permitido.

Lo decidimos así porque es lo habitual, porque el código convive con librerías que ya hablan inglés, porque evita nombres mezclados y tildes en los identificadores, y porque el repositorio lo puede leer quien no sepa español. David: «código siempre en inglés».

## Opciones consideradas

- **Los términos del dominio en español dentro del código.** La palabra del glosario sería literalmente la del código, sin traducción de por medio. Se descartó por la mezcla de idiomas en cada nombre y por quien lea el repositorio desde fuera.

## Consecuencias

- Hay una traducción entre lo que se dice y lo que está escrito en el código. Quien lee un ticket en español tiene que pasar por la tabla.
- Un agente puede inventarse un sinónimo. Una comprobación automática rechaza los sinónimos prohibidos.
- Cambiar un nombre después es caro: toca tablas, rutas y tipos. La tabla se revisa antes de la primera migración con tablas del dominio.
