// Whether each run of the record opened the guide of its parts: by run, and
// by part the share of runs that opened it with Read, and with Read or a
// shell command. `pnpm agents:guides`.

import {
  changedFiles,
  GUIDES,
  readingOf,
  readTranscript,
  transcriptOf,
} from './lib/guides.ts'
import { allRuns, mainRoot, type Run } from './lib/runs.ts'

function percent(part: number, whole: number): string {
  return `${Math.round((100 * part) / whole)} %`
}

function report(root: string, runs: Run[]): string {
  // A round only resumes a session: the launch is the run that reads.
  const launches = runs.filter((run) => !run.round && run.sessionId)
  const measured = launches.flatMap((run) => {
    const file = transcriptOf(run.sessionId ?? '')
    if (!file) return []
    const changed = changedFiles(root, run.branch, run.startedAt)
    return [
      { run, ...readingOf(readTranscript(file), run.worktree, changed) },
    ]
  })
  if (measured.length === 0) return 'No hay ninguna transcripción que medir.\n'
  const lines = measured.map(
    ({ run, parts, read, shell }) =>
      `#${run.ticket}: partes ${parts.join(', ') || 'ninguna con guía'}; Read ${read.map((g) => g.split('/').pop()).join(', ') || '-'}; shell ${shell.map((g) => g.split('/').pop()).join(', ') || '-'}`,
  )
  const byPart = Object.entries(GUIDES).map(([part, guide]) => {
    const touching = measured.filter(({ parts }) => parts.includes(part))
    if (touching.length === 0) return `- ${part}: ninguna ejecución`
    const read = touching.filter(({ read }) => read.includes(guide)).length
    const either = touching.filter(
      ({ read, shell }) => read.includes(guide) || shell.includes(guide),
    ).length
    return `- ${part} (${guide}): ${percent(read, touching.length)} con Read, ${percent(either, touching.length)} con Read o shell, de ${touching.length} ejecuciones`
  })
  return `${[
    `Ejecuciones medidas: ${measured.length} de ${launches.length} lanzamientos`,
    '',
    ...lines,
    '',
    'Por parte:',
    ...byPart,
  ].join('\n')}\n`
}

const root = mainRoot(process.cwd())
process.stdout.write(report(root, allRuns(root)))
