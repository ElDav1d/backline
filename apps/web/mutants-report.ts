// What `mutants.ts` reads of the report Stryker leaves: which mutants are
// alive, written the way the ticket of the night shows them.

export interface Position {
  line: number
  column: number
}

export interface Mutant {
  status: string
  mutatorName: string
  replacement?: string
  location: { start: Position; end: Position }
}

export interface Report {
  files: Record<string, { source: string; mutants: Mutant[] }>
}

const ALIVE = new Set(['Survived', 'NoCoverage'])

// The line of the mutant before and after, as the ticket shows it.
function describe(file: string, source: string, mutant: Mutant): string {
  const { start, end } = mutant.location
  const lines = source.split('\n')
  const before = lines[start.line - 1] ?? ''
  const stop = end.line === start.line ? end.column - 1 : before.length
  const after =
    before.slice(0, start.column - 1) +
    (mutant.replacement ?? '') +
    before.slice(stop) +
    (end.line === start.line ? '' : ' …')
  const name = `\`${file}:${String(start.line)}\` (${mutant.mutatorName})`
  return `${name}\n\n\`\`\`diff\n- ${before.trim()}\n+ ${after.trim()}\n\`\`\``
}

// The living mutants of a report, one text each.
export function aliveIn(outcome: Report): string[] {
  return Object.entries(outcome.files).flatMap(([file, { source, mutants }]) =>
    mutants
      .filter(({ status }) => ALIVE.has(status))
      .map((mutant) => describe(file, source, mutant)),
  )
}
