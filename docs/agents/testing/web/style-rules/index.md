# Las reglas de estilo de una prueba

Diez reglas. Léelas en orden antes de escribir tu primera prueba aquí.

| # | Regla | Qué dice | Página |
|---|---|---|---|
| 1 | Estructura plana | Sin `describe()`: un solo nivel de pruebas | [structure.md](structure.md) |
| 2 | Nombres descriptivos | Lo que hace y ve la persona, no lo de dentro | [structure.md](structure.md) |
| 3 | Tres partes | Preparar, actuar y comprobar | [structure.md](structure.md) |
| 4 | Consultas semánticas | Se localiza por rol y nombre accesible. El texto comprueba, no localiza | [queries.md](queries.md) |
| 5 | Un comportamiento | Cada prueba comprueba una sola cosa | [one-behavior.md](one-behavior.md) |
| 6 | Valores escritos a mano | Nunca se importa una constante del dominio | [hardcoded-values.md](hardcoded-values.md) |
| 7 | Comentarios | Solo el porqué, nunca el qué | [comments.md](comments.md) |
| 8 | Comparadores explícitos | `toHaveLength`, `toBeInTheDocument` y los demás | [assertion-syntax.md](assertion-syntax.md) |
| 9 | Esperas | `findBy` y `waitFor`. Nunca un temporizador | [async-waitfor.md](async-waitfor.md) |
| 10 | Espías y limpieza | Lo que se monta en una prueba se desmonta al acabar | [mock-restore.md](mock-restore.md) |

El orden tiene sentido:

- **De la 1 a la 3,** la forma de la prueba.
- **La 4,** cómo se elige un elemento.
- **De la 5 a la 7,** qué contiene y cómo se describe.
- **De la 8 a la 10,** la técnica: comparar, esperar y limpiar.

## La lista rápida

```
- [ ] Sin describe(): un solo nivel de pruebas
- [ ] El nombre dice lo que hace y ve la persona
- [ ] Tres partes claras: preparar, actuar y comprobar
- [ ] Se localiza por rol y nombre accesible. El texto solo comprueba contenido
- [ ] Un comportamiento por prueba
- [ ] Valores escritos a mano, sin constantes importadas
- [ ] Comentarios solo para el porqué
- [ ] Comparadores explícitos
- [ ] Lo asíncrono se espera con findBy o waitFor
- [ ] Los espías se restauran al acabar cada prueba
```
