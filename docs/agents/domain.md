# La documentación del dominio

Cómo se usa la documentación del dominio de este repositorio al explorar el código o al escribir un ticket.

## Antes de explorar, lee esto

- **`GLOSSARY.md`**, en la raíz. Es un solo contexto.
- **`docs/adr/`**: las decisiones que tocan la zona en la que vas a trabajar.

## Usa el vocabulario del glosario

- **En un ticket, un documento o un texto de la interfaz,** usa el término del glosario en español. No uses los sinónimos que el glosario pide evitar.
- **En el código,** usa el nombre en inglés de la sección «En el código» de `GLOSSARY.md`. Es el único permitido para ese término.
- **Si el concepto que necesitas no está en el glosario,** o estás inventando un lenguaje que el proyecto no usa, o falta un término. Déjalo anotado en el ticket.

## Avisa de los conflictos con un ADR

Si lo que propones contradice un ADR, dilo de forma expresa en vez de pasarlo por alto:

> _Contradice el ADR 0005 (SQL a mano, sin ORM), pero merece reabrirse porque…_
