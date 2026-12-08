# Migraciones y contrato

Todo en esta página es *Propuesta* (P13), salvo lo que dice «Decidido».

Las rutas de carpetas y los comandos: pendiente del #21.

## Una migración no lleva prueba propia del agente

La ensaya la CI, de ida y de vuelta. Decidido (D-plan). *Propuesta (P13):* el agente no escribe una prueba para su migración.

| Caso | Qué haces |
|---|---|
| La migración cambia solo la estructura | Nada más: la CI la ensaya |
| La migración mueve datos | Espera a su especificación. Las especificaciones son tablas protegidas que no escribes (`docs/agents/specs.md`) |

## El contrato guardado

El contrato OpenAPI guardado tiene que coincidir con el que genera el código. Decidido (D-plan).

*Propuesta (P13):*

- **El contrato guardado se regenera con su comando y nunca se edita a mano.** El comando: pendiente del #21.
- **La PR dice que el contrato ha cambiado,** porque es un punto de choque con otros tickets.

```text
# ❌ Editar a mano el fichero del contrato
# ✅ Regenerarlo con su comando, y decir en la PR: «Cambia el contrato»
```

## Lo que no se hace

- Escribir una prueba para una migración.
- Editar el contrato guardado a mano.
- Cambiar el contrato sin decirlo en la PR.
