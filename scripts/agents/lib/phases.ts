// The three phases around the construction of a ticket: the task of each one,
// what its session answers and what that leaves in GitHub. The session writes
// nothing there: `chain.ts` does, so the rest of the ticket stays as it was,
// the hidden words never get out and the marks always say what was found.

import {
  ticketComments,
  davidsComment,
  davidsReview,
  NOT_THE_TASK,
} from './comments.ts'
import { guidesToRead } from './guides.ts'
import { withoutNames } from './review.ts'
import type { Ticket } from './ticket.ts'

const text = { type: 'string' }
const texts = { type: 'array', items: text }
const object = (properties: Record<string, object>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
})
const orNull = { type: ['string', 'null'] }

// What no phase does, whatever its task says: the hooks already refuse
// merging, and only David marks the findings of a review or his own
// `/verify`. Nor does it go to the debugging port of a browser.
export const DENIED = [
  'Bash(git push*)',
  'Bash(gh pr merge*)',
  'Bash(gh pr comment*)',
  'Bash(gh pr edit*)',
  'Bash(gh pr review*)',
  'Bash(gh issue comment*)',
  'Bash(gh issue edit*)',
  'Bash(gh issue close*)',
  'Bash(gh api *-X*)',
  'Bash(gh api *--method*)',
  'Bash(gh api *-f *)',
  'Bash(gh api *-F *)',
  'Bash(gh api *--field*)',
  'Bash(gh api *--raw-field*)',
  'Bash(gh api *--input*)',
  'Bash(*9222*)',
]

const WRITES_NOTHING =
  'No escribes nada en GitHub, ni empujas, ni haces commit: respondes con lo que se te pide y lo publica el guion que te ha lanzado. El repositorio es público: no nombres a ninguna persona que no salga ya en el ticket, ni a ningún experto.'

// The order to invoke the expert skills the session has, or nothing without
// any. They are written to review, so «Decidir» checks its decisions with them.
function expertsOrder(experts: string[], when: string): string {
  if (experts.length === 0) return ''
  return `Tienes estas skills de expertos: ${experts.map((name) => `\`experts:${name}\``).join(', ')}. Invocarlas es obligatorio, ${when}, con la herramienta Skill:

- Si el ticket toca una pantalla, invoca la de interfaz.
- Si toca la API, los datos o los límites entre módulos, invoca la de arquitectura.
- Si toca las dos cosas, invoca las dos.

Sigue de ellas solo el criterio: no lanzas subagentes ni escribes un informe de revisión.

`
}

// Without line breaks, so that nothing a session answers opens a section or a
// criterion, nor reads as one of David's marks.
function line(answer: string): string {
  return withoutNames(answer)
    .replace(/\s*\n\s*/g, ' ')
    .trim()
}

function bullets(answers: string[], none: string): string {
  return answers.length === 0
    ? `- ${none}`
    : answers.map((answer) => `- ${line(answer)}`).join('\n')
}

// Which experts the session invoked, taken from its transcript.
function expertsLine(invoked: string[]): string {
  return `**Skills de expertos invocadas:** ${invoked.map((name) => `\`${withoutNames(name)}\``).join(', ') || 'ninguna'}.`
}

// ---- Decidir

export interface Decisions {
  contradiction: string | null
  decisions: {
    decision: string
    example: string
    alternative: string | null
  }[]
}

export const DECISIONS_SCHEMA = object({
  contradiction: orNull,
  decisions: {
    type: 'array',
    items: object({ decision: text, example: text, alternative: orNull }),
  },
})

const DECIDED = '<!-- backline:decisions -->'

export function isDecided(body: string): boolean {
  return body.includes(DECIDED)
}

export function decidePrompt(
  number: number,
  ticket: Ticket,
  experts: string[],
): string {
  return `Eres la fase «Decidir» del ticket #${number}, «${ticket.title}», que va abajo. Otra sesión, que solo leerá el ticket y las guías, lo construirá después: tú tomas antes las decisiones que el ticket deja abiertas, para que no tenga que tomarlas ella. No construyes nada.

Estás en una copia de \`main\`, sin rama, que se borra al terminar. Lee los comentarios del ticket, con \`${ticketComments(number)}\`. ${NOT_THE_TASK} Lee también, de lo que toca el ticket: las decisiones del plan, \`docs/discovery/05-plan.md\`, que es largo y se busca por palabras; los ADR de \`docs/adr/\`; las guías de \`docs/agents/\`; la foto del contrato, \`contract-photo/\`; y el código.

- **Decide solo lo que hace falta para construir lo que pide el ticket,** y elige lo más sencillo que lo cumple. Lo que el ticket, la foto o una guía ya dicen no es una decisión. Si no queda nada que decidir, devuelve la lista vacía.
- **Cada decisión lleva un ejemplo concreto de qué ve quien usa el producto.** En un ticket de entorno, quien lo usa es David.
- **Si una decisión evita una puerta de David,** es decir, algo que tendría que aprobar, dibujar o escribir él, como una fila de una especificación o la foto de una pantalla, di en \`alternative\` la opción que no la evita. Si no, \`alternative\` es \`null\`.
- **Si el ticket contradice el plan, un ADR, una guía o una especificación, no eliges tú:** di en \`contradiction\` qué contradice a qué, con sus rutas, y deja la lista vacía. Si no, \`contradiction\` es \`null\`.

${expertsOrder(experts, 'antes de responder, para comprobar tus propias decisiones')}${WRITES_NOTHING}

${guidesToRead(ticket.body)}${ticket.body}
`
}

// The section that goes at the end of the body of the ticket.
export function decisionsSection(
  { decisions }: Decisions,
  invoked: string[],
): string {
  const list = decisions.map(
    ({ decision, example, alternative }, index) =>
      `${index + 1}. **Decisión del agente:** ${line(decision)}
   - **Qué ve quien usa el producto:** ${line(example)}${
     alternative
       ? `\n   - **Evita una puerta de David. La alternativa que no la evita:** ${line(alternative)}`
       : ''
   }`,
  )
  return `## Decisiones

${DECIDED}

Las ha tomado un agente, en la fase «Decidir» de \`pnpm agents:phases\`. David no las ha visto.

${list.join('\n') || 'No hay nada que decidir: el ticket ya dice lo que hace falta para construirlo.'}

${expertsLine(invoked)}
`
}

// ---- Verificar

export interface Verification {
  tested: string[]
  failures: { what: string; mustFix: boolean }[]
  untested: string[]
}

export const VERIFICATION_SCHEMA = object({
  tested: texts,
  failures: {
    type: 'array',
    items: object({ what: text, mustFix: { type: 'boolean' } }),
  },
  untested: texts,
})

const VERIFIED = /<!-- backline:verification commit=(\w+) must-fix=(\d+) -->/g

// The commit a comment says it verified and how many failures it has to fix,
// or null if it is not a verification. A comment may quote a mark: its own is
// the last.
export function verified(
  body: string,
): { commit: string; mustFix: number } | null {
  const found = [...body.matchAll(VERIFIED)].at(-1)
  return found?.[1] ? { commit: found[1], mustFix: Number(found[2]) } : null
}

export function verifyPrompt(
  number: number,
  ticket: Ticket,
  target: {
    pr: number
    commit: string
    review: number | null
    database: string
    ports: number[]
  },
  experts: string[],
): string {
  const { pr, commit, review, database, ports } = target
  const [web, api] = ports
  return `Eres la fase «Verificar» de la PR #${pr}, que cierra el ticket #${number}, «${ticket.title}», que va abajo. No la has escrito tú. Compruebas en un sistema real que hace lo que pide el ticket: arrancas lo que cambia, lo usas como lo usaría una persona y miras lo que pasa. Las pruebas ya las ejecuta la CI: volver a lanzarlas no es verificar.

Estás en una copia sin rama del commit ${commit}, el último de la PR, que se borra al terminar. Empieza con \`pnpm install\`. Lee la PR con \`gh pr view ${pr}\` y \`git diff origin/main...HEAD\`, su CI con \`gh pr checks ${pr}\` y ${
    review === null
      ? 'ten en cuenta que no tiene revisión externa: dilo en lo que queda sin probar.'
      : `su revisión externa con \`${davidsReview(pr, String(review))}\`: comprueba también que lo que había que arreglar está arreglado.`
  }

**Tu sistema es solo tuyo.** Hay otras sesiones en esta máquina:

- **La base de datos** se llama \`${database}\`, o empieza por ese nombre si necesitas más de una. La creas en el PostgreSQL compartido, con \`docker compose -f apps/api/compose.yaml up -d --wait\` y \`docker compose -f apps/api/compose.yaml exec -T postgres createdb -U postgres ${database}\`. No toques ninguna otra.
- **Los puertos** son el ${web} para la web y el ${api} para la API. Cómo se arranca la API está en \`docs/agents/server.md\`, «Arrancarla en local», con \`MAIL_TO_LOG=true\` y \`WEB_URL=http://localhost:${web}\`. Tiene que estar en marcha antes de compilar la web, que la llama con \`API_URL=http://localhost:${api}\`.
- **El navegador** es el de Chrome DevTools de esta sesión.
- **Al terminar apaga lo que arrancaste y borra la base de datos,** menos el PostgreSQL, que lo usan las demás. No arranques nada fuera de esta copia.

No cambias el código ni arreglas nada. Si el ticket no toca nada que se arranque, comprueba lo que sí se pueda ejecutar. No ejecutes nada que llame a Claude, cambie GitHub o toque lo desplegado.

${expertsOrder(experts, 'antes de responder, para mirar lo que has probado con su criterio')}Responde con tres listas, en castellano y con una frase por elemento:

- \`tested\`: qué has probado y qué has visto, criterio a criterio. Solo lo que hayas ejecutado tú.
- \`failures\`: qué falla, cada fallo con cómo se repite. \`mustFix\` es \`true\` si incumple un criterio del ticket, rompe algo que funcionaba o la CI está en rojo por él, y \`false\` si es un detalle que puede decidir David.
- \`untested\`: qué queda sin probar y por qué. Lo que solo puede hacer David, como \`/verify\`, va aquí.

${WRITES_NOTHING}

${guidesToRead(ticket.body)}${ticket.body}
`
}

// The comment that goes to the PR. Its mark says which commit it verified.
export function verificationComment(
  { tested, failures, untested }: Verification,
  commit: string,
  invoked: string[],
): string {
  const mustFix = failures.filter((failure) => failure.mustFix).length
  return `## Verificación en un sistema real

La ha hecho un agente que no escribió la PR, en la fase «Verificar» de \`pnpm agents:phases\`, sobre el commit ${commit}. No sustituye al \`/verify\` de David. Fallos que hay que arreglar: ${mustFix}.

**Probado**

${bullets(tested, 'Nada.')}

**Falla**

${bullets(
  failures.map(
    (failure) =>
      `${failure.mustFix ? '**Hay que arreglarlo:**' : 'Detalle, queda para David:'} ${failure.what}`,
  ),
  'Nada.',
)}

**Sin probar**

${bullets(untested, 'Nada.')}

${expertsLine(invoked)}

<!-- backline:verification commit=${commit} must-fix=${mustFix} -->
`
}

// ---- Cerrar

export interface Closing {
  before_merging: string[]
  description: string
  list_item: string | null
}

export const CLOSING_SCHEMA = object({
  before_merging: texts,
  description: text,
  list_item: orNull,
})

const CLOSING =
  /<!-- backline:closing commit=(\w+) -->[\s\S]*?<!-- \/backline:closing -->\s*/g

// The commit a description was closed for, or null if it has not been.
export function closedFor(description: string): string | null {
  return [...description.matchAll(CLOSING)][0]?.[1] ?? null
}

// The list of what has to be settled before opening the product
// (docs/agents/issue-tracker.md).
export const OPEN_LIST = 137

// The item of the list that belongs to a ticket, with the lines under it: the
// one whose first line names it. A line under another item may name it too.
export function listItem(list: string, number: number): string | null {
  const names = new RegExp(`#${number}(?!\\d)`)
  const items = list.match(/^- \[[ x]\] .*(?:\r?\n[ \t]+\S.*)*/gm) ?? []
  return items.find((item) => names.test(item.split('\n')[0] ?? '')) ?? null
}

// An item can only grow under its line: it is still one item, about the same
// ticket, and its box stays as it was, because the PR is not merged yet.
export function isSameItem(before: string, after: string): boolean {
  const [first = '', ...rest] = after.split('\n')
  return (
    first.slice(0, 6) === before.slice(0, 6) &&
    rest.every((row) => /^[ \t]+\S/.test(row))
  )
}

export function closePrompt(
  number: number,
  ticket: Ticket,
  target: {
    pr: number
    review: number | null
    verification: { id: number; mustFix: number }
    item: string | null
  },
): string {
  const { pr, review, verification, item } = target
  return `Eres la fase «Cerrar» de la PR #${pr}, que cierra el ticket #${number}, «${ticket.title}», que va abajo. La PR ya está construida, revisada y verificada. Dejas su descripción al día para que David decida si la fusiona: mira la descripción, no el código.

Estás en una copia de \`main\`, sin rama, que se borra al terminar. Lee la PR con \`gh pr view ${pr}\`, su CI con \`gh pr checks ${pr}\`, la verificación con \`${davidsComment(String(verification.id))}\`${review === null ? '' : `, la revisión externa con \`${davidsReview(pr, String(review))}\``} y, si hace falta, el código con \`git log\` y \`gh pr diff ${pr}\`. Cómo es la descripción de una PR está en \`docs/agents/git.md\`.

Responde con esto, en castellano:

- \`before_merging\`: lo que David tiene que saber o decidir antes de fusionar, cada cosa en una o dos frases que se entiendan sin leer el código, de la más importante a la menos. Va arriba y en negrita. Mira los fallos que la verificación deja sin arreglar${verification.mustFix > 0 ? `, que son ${verification.mustFix} y van los primeros` : ''}, lo que ha quedado sin probar, las decisiones del ticket que evitan una puerta suya, la CI si no está en verde y ${review === null ? 'que la PR no tiene revisión externa' : 'lo que la revisión externa pidió arreglar y sigue sin arreglar en el último commit'}. Si no hay nada, la lista va vacía.
- \`description\`: la descripción entera de la PR al día con lo que hay en su último commit, sin repetir lo de \`before_merging\`. Conserva lo que siga siendo cierto, el enlace al ticket y los criterios copiados letra por letra: marcados, los que la PR cumple. El criterio de \`/verify\` lo marca solo David: déjalo como está.
- \`list_item\`: ${
    item === null
      ? `\`null\`: el ticket no está en el #${OPEN_LIST}.`
      : `la línea de este ticket en el #${OPEN_LIST}, la lista de lo que hay que resolver antes de abrir el producto, al día con lo que esta PR resuelve y lo que deja abierto, y con las líneas sangradas que lleve debajo. Conserva su casilla como está, porque la PR no está fusionada, y no añadas ninguna línea sin sangrar. Hoy dice:

${item}`
  }

No marques ningún hallazgo de la revisión externa como \`real\` o \`falso\`: es de David. ${WRITES_NOTHING}

${ticket.body}
`
}

// The description of the PR, with what David has to know on top. Null when
// the answer has lost the link to the ticket.
export function closedDescription(
  { before_merging, description }: Closing,
  current: string,
  number: number,
  commit: string,
  verification: { url: string; mustFix: number },
): string | null {
  const link = new RegExp(`(closes|part of) #${number}(?!\\d)`, 'i')
  if (!link.test(description)) return null
  const known = [
    ...(verification.mustFix > 0
      ? [
          `La verificación deja ${verification.mustFix} ${verification.mustFix === 1 ? 'fallo' : 'fallos'} sin arreglar: ${verification.url}`,
        ]
      : []),
    ...before_merging,
  ].map((it) =>
    withoutNames(it)
      .replace(/\*\*/g, '')
      .replace(/\s*\n\s*/g, ' ')
      .trim(),
  )
  const list =
    known.map((it) => `- **${it}**`).join('\n') ||
    '- **Nada que saber ni que decidir.**'
  // Only David ticks the criterion of `/verify`.
  const ticked = new Set(current.split(/\r?\n/))
  const rest = withoutNames(description)
    .replace(CLOSING, '')
    .split(/\r?\n/)
    .map((row) =>
      /^\s*- \[x\].*\/verify/i.test(row) && !ticked.has(row)
        ? row.replace(/\[x\]/i, '[ ]')
        : row,
    )
    .join('\n')
  return `<!-- backline:closing commit=${commit} -->
**Antes de fusionar:**

${list}

<!-- /backline:closing -->

${rest}`
}
