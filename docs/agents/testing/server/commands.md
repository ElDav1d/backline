# Comandos y flujo de trabajo

## Los comandos

Pendiente del #21. Cuando existan, aquí va cómo se lanzan todas las pruebas del servidor, un solo fichero, las que coinciden con un nombre, y la regeneración del contrato.

No inventes un comando ni una ruta de carpeta. Si hace falta uno y no está aquí, déjalo comentado en el ticket con `ready-for-human`.

## El flujo, en pasos

```
1. Leer el criterio del ticket
   ↓ (de él sale la prueba)

2. Comprobar qué constructores y ayudas existen
   ↓ (solo escribes el que falte y esta prueba necesite)

3. La prueba de ruta
   ↓ (ROJO: falla, la operación no existe)

4. El código
   ↓ (VERDE: lo mínimo para que pase)

5. Reordenar hacia el dominio
   ↓ (la prueba de ruta no se rompe)

6. Una tabla unitaria del dominio, si dos pruebas de ruta serían iguales salvo en los valores
   ↓ (67: casos en tabla)

7. Una prueba de repositorio, solo si su consulta es densa
   ↓ (hoy, el tablón; las consultas de eventos las cubre su especificación)

8. Lanzar todas las pruebas y las comprobaciones
   ↓ (en verde, sin desactivar ninguna)

9. Si hay migración: la ensaya la CI. Si cambia el contrato: regenerarlo
   ↓ (P13)

10. La PR
    (dice si el contrato ha cambiado; ver `docs/agents/git.md`)
```

## Si algo no encaja

| Situación | Qué haces |
|---|---|
| Te falta algo en el `conftest.py` raíz | Comentario en el ticket y `ready-for-human` |
| El ticket contradice una regla de esta guía | Comentario en el ticket y `ready-for-human` |
| Una página pendiente cubre tu caso | Comentario en el ticket y `ready-for-human` |
