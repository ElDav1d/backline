// The chain of phases of a ticket, which `phases.ts` starts detached: decide,
// build, verify and close. Each phase is a new session, and what it hands to
// the next is what it leaves in GitHub: a phase is done when its result is
// there, however its session ended. So a chain that was cut goes on, started
// again, at the first phase without a result.

import { spawnSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'
import { createServer, type AddressInfo } from 'node:net'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { BOARD, moveCard } from '../../.claude/hooks/lib/board.ts'
import { invokedExperts, runClaude } from './lib/claude.ts'
import { closeCopy, databasesOf, openCopy } from './lib/copy.ts'
import {
  gh,
  pullRequestOf,
  verificationsOf,
  type PullRequest,
} from './lib/github.ts'
import { launchPrompt } from './lib/launch.ts'
import {
  closedDescription,
  closedFor,
  closePrompt,
  CLOSING_SCHEMA,
  decidePrompt,
  DECISIONS_SCHEMA,
  decisionsSection,
  DENIED,
  isDecided,
  isSameItem,
  listItem,
  OPEN_LIST,
  VERIFICATION_SCHEMA,
  verificationComment,
  verifyPrompt,
  type Closing,
  type Decisions,
  type Verification,
} from './lib/phases.ts'
import {
  expertSkills,
  expertsPlugin,
  externalReview,
  toFix,
  withoutNames,
} from './lib/review.ts'
import {
  isBuild,
  mainRoot,
  PHASES,
  runFile,
  runFiles,
  writeRun,
  type Phase,
  type Run,
} from './lib/runs.ts'
import {
  config,
  environmentFor,
  hasRoom,
  MODELS,
  MOST_CAPABLE,
  startSession,
  worktreeOf,
} from './lib/session.ts'
import { sleep } from './lib/sleep.ts'
import type { Ticket } from './lib/ticket.ts'

// A phase that ends without its result is repeated once.
const ATTEMPTS = 2
// How long a run just started may take to write down its process.
const STARTING_MS = 60_000
const STUCK_LABEL = 'agent-stuck'
const READY_LABEL = 'ready-for-agent'

const [ticketArgument = '', branch = ''] = process.argv.slice(2)
const number = Number(ticketArgument)
const root = mainRoot(process.cwd())
const worktree = worktreeOf(root, number)

function say(text: string): void {
  process.stdout.write(`${new Date().toISOString()} ${text}\n`)
}

interface Recorded {
  file: string
  run: Run
}

// The runs of the ticket of that kind, from the first to the last.
function runsOf(kind: (run: Run) => boolean): Recorded[] {
  return runFiles(root)
    .filter(({ run }) => run.ticket === number && kind(run))
    .sort((a, b) => a.run.startedAt.localeCompare(b.run.startedAt))
}

function pause(): void {
  sleep(config().pollSeconds * 1000)
}

function readTicket(): Ticket {
  return JSON.parse(
    gh(root, 'issue', 'view', String(number), '--json', 'title,body,labels'),
  ) as Ticket
}

function openPullRequest(): PullRequest | null {
  const pr = pullRequestOf(root, branch)
  return pr?.state === 'OPEN' ? pr : null
}

// The PR of a phase that needs one. David may have merged it meanwhile.
function thePullRequest(): PullRequest {
  const pr = openPullRequest()
  if (!pr) throw new Error(`La rama \`${branch}\` ya no tiene una PR abierta.`)
  return pr
}

// Hands the ticket to David, saying why, and ends the chain.
// The comment is public: no hidden word, and no path of the computer.
function stop(said: string): never {
  const reason = withoutNames(
    said.replaceAll(root, '.').replaceAll(homedir(), '~'),
  )
  say(`Se para: ${reason}`)
  const ticket = String(number)
  gh(
    root,
    'issue',
    'comment',
    ticket,
    '--body',
    `**La cadena de fases se ha parado en este ticket.**\n\n${reason}`,
  )
  gh(
    root,
    'issue',
    'edit',
    ticket,
    '--add-label',
    STUCK_LABEL,
    '--remove-label',
    READY_LABEL,
  )
  moveCard(root, ticket, BOARD.blocked)
  // The record counts it as a ticket that went back to David.
  const last = runsOf(() => true).at(-1)
  if (last) writeRun(last.file, { ...last.run, returned: true })
  process.exit(1)
}

// The agent that builds hands the ticket to David on its own: it has already
// said why there.
function stopIfHandedOver(): void {
  if (!readTicket().labels.some(({ name }) => name === STUCK_LABEL)) return
  say('Se para: el agente que construye ha devuelto el ticket a David.')
  process.exit(1)
}

// Runs a phase until its result is in GitHub, at most twice.
function until(phase: Phase, isDone: () => boolean, attempt: () => void): void {
  for (let tried = 0; !isDone(); tried++) {
    if (tried === ATTEMPTS)
      stop(
        `La fase «${PHASES[phase]}» ha terminado ${ATTEMPTS} veces sin dejar su resultado. Lo que hizo cada sesión está en \`.claude/runs/\`, en la máquina que la lanzó.`,
      )
    say(`Fase «${PHASES[phase]}», intento ${tried + 1}.`)
    attempt()
  }
}

function waitForRoom(): void {
  while (!hasRoom(root)) pause()
}

interface Answer<T> {
  answer: T
  // The expert skills the session invoked.
  invoked: string[]
}

// One session of a phase, in a copy of its own at that commit. Null when it
// gives no answer.
function runPhase<T>(
  phase: Exclude<Phase, 'build'>,
  commit: string,
  schema: object,
  prompt: (ticket: Ticket, experts: string[], folder: string) => string,
): Answer<T> | null {
  waitForRoom()
  const ticket = readTicket()
  const folder = openCopy(root, `ticket-${number}-${phase}`, commit)
  let plugin: string | null = null
  try {
    const missing: string[] = []
    let experts: string[] = []
    if (phase !== 'close')
      try {
        const skills = expertSkills('Fase', (text) => missing.push(text))
        if (skills.length > 0) plugin = expertsPlugin(skills)
        experts = skills.map((skill) => basename(skill))
      } catch (error) {
        missing.push(
          `Fase sin expertos: no se han podido copiar. ${String(error)}`,
        )
      }
    for (const text of missing) say(text)
    const choice = phase === 'close' ? MODELS['El intermedio'] : MOST_CAPABLE
    const run: Run = {
      ticket: number,
      title: ticket.title,
      kind: kindOf(ticket),
      ...(choice ?? MOST_CAPABLE),
      branch,
      worktree: folder,
      startedAt: new Date().toISOString(),
      phase,
      ...(phase !== 'close' && { experts }),
      ...(missing.length > 0 && { expertsMissing: missing }),
      pid: process.pid,
    }
    const file = runFile(root, run)
    writeRun(file, run)
    const { answer, transcript } = runClaude(
      file,
      run,
      prompt(ticket, experts, folder),
      { schema, plugin, denied: DENIED, env: phaseEnvironment(phase, ticket) },
    )
    return answer === null
      ? null
      : { answer: answer as T, invoked: invokedExperts(transcript ?? '') }
  } finally {
    closeCopy(root, folder)
    if (plugin) rmSync(plugin, { recursive: true, force: true })
  }
}

// The type of the ticket, which is what its cost is counted under, whatever
// the model of the phase.
function kindOf(ticket: Ticket): string {
  return (
    ticket.body.match(/\*\*Modelo de partida:\*\*\s*(.+)/)?.[1]?.trim() ?? ''
  )
}

// «Verificar» is not a background session, like the external review: in the
// commit of the PR the stop hook would run every check again, and would not
// let it end to say that one fails. What it loses, DENIED refuses.
function phaseEnvironment(phase: Phase, ticket: Ticket): NodeJS.ProcessEnv {
  const env = environmentFor(ticket.title)
  if (phase === 'verify') {
    delete env.BACKLINE_BACKGROUND
    delete env.BACKLINE_GUARDS
    delete env.CLAUDE_JOB_DIR
  }
  return env
}

// ---- Decidir

function decide(): void {
  until(
    'decide',
    () => isDecided(readTicket().body),
    () => {
      const decided = runPhase<Decisions>(
        'decide',
        'origin/main',
        DECISIONS_SCHEMA,
        (ticket, experts) => decidePrompt(number, ticket, experts),
      )
      if (!decided) return
      const { answer, invoked } = decided
      if (answer.contradiction) {
        stop(
          `La fase «Decidir» ha encontrado una contradicción, y no elige ella:\n\n${answer.contradiction}`,
        )
      }
      // Read again, so that nothing written meanwhile is lost.
      const { body } = readTicket()
      gh(
        root,
        'issue',
        'edit',
        String(number),
        '--body',
        `${body}\n\n${decisionsSection(answer, invoked)}`,
      )
    },
  )
}

// ---- Construir

const builds = (): Recorded[] => runsOf(isBuild)

// Whether the process of a run is still that run, which it carries among its
// arguments: after a restart its number may be anyone's.
function isGoingOn({ file, run }: Recorded): boolean {
  if (run.pid === undefined)
    return Date.now() - Date.parse(run.startedAt) < STARTING_MS
  const shown = spawnSync(
    'ps',
    ['-p', String(run.pid), '-ww', '-o', 'command='],
    { encoding: 'utf8' },
  )
  return (shown.stdout ?? '').includes(basename(file))
}

// Waits for the agent that builds, with its CI, its review and its round. It
// looks twice: a launch starts its round just before it ends.
function waitForBuilder(): void {
  const isBuilding = () => builds().some(isGoingOn)
  while (isBuilding() || isBuilding()) pause()
}

function node(
  script: string,
  ...args: string[]
): { ok: boolean; output: string } {
  const result = spawnSync(
    process.execPath,
    [join(import.meta.dirname, script), ...args],
    { cwd: root, encoding: 'utf8' },
  )
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`
  process.stdout.write(output)
  return { ok: result.status === 0, output }
}

// The construction is `pnpm agents:launch`. If its worktree is already there,
// another agent goes on in it, with the same task.
function startBuilder(): void {
  waitForRoom()
  const last = builds().at(-1)?.run
  if (last && existsSync(worktree)) {
    const ticket = readTicket()
    const { title, kind, model, effort } = last
    startSession(
      root,
      {
        ticket: number,
        title,
        kind,
        model,
        effort,
        branch,
        worktree,
        startedAt: new Date().toISOString(),
        phase: 'build',
        repeat: true,
      },
      `Otra sesión empezó este encargo y se cortó antes de abrir la PR. Mira primero qué dejó hecho en esta copia de trabajo, con \`git status\` y \`git log origin/main..\`, y sigue desde ahí.\n\n${launchPrompt(number, ticket, branch)}`,
    )
    return
  }
  const summary = branch.slice(`ticket/${number}-`.length)
  const launched = node('launch.ts', String(number), summary)
  if (launched.ok) return
  // Someone else may have taken the place in between.
  if (!hasRoom(root)) return startBuilder()
  stop(`La fase «Construir» no ha podido empezar:\n\n${launched.output.trim()}`)
}

// Resumes the agent that built the PR, once there is room, and waits for it.
// Whether it could be resumed.
function resumeBuilder(...args: string[]): boolean {
  waitForRoom()
  if (!node('resume.ts', String(number), ...args).ok)
    return hasRoom(root) ? false : resumeBuilder(...args)
  waitForBuilder()
  stopIfHandedOver()
  return true
}

// Whether the agent has ended a round started after that moment.
function hasEndedRound(after: string): boolean {
  return builds().some(
    ({ run }) => run.round && run.endedAt && run.startedAt > after,
  )
}

function build(): void {
  waitForBuilder()
  until(
    'build',
    () => openPullRequest() !== null,
    () => {
      startBuilder()
      waitForBuilder()
      stopIfHandedOver()
    },
  )
  // A launch cut while it waited for the CI or the review does what was left.
  const last = builds().at(-1)
  if (
    last &&
    !last.run.round &&
    last.run.returned === undefined &&
    existsSync(worktree)
  ) {
    writeRun(last.file, {
      ...last.run,
      endedAt: last.run.endedAt ?? new Date().toISOString(),
    })
    node('run.ts', last.file)
    waitForBuilder()
    stopIfHandedOver()
  }
  // The round of the external review, if the launch could not start it or it
  // was cut.
  const launch = builds().findLast(({ run }) => !run.round)?.run
  const review = externalReview(root, thePullRequest().number)
  if (
    launch &&
    review &&
    toFix(review.findings) &&
    !hasEndedRound(launch.startedAt)
  )
    resumeBuilder(String(review.id))
}

// ---- Verificar

const ports = await Promise.all([freePort(), freePort()])

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer().on('error', reject)
    server.listen(0, () => {
      const { port } = server.address() as AddressInfo
      server.close(() => resolve(port))
    })
  })
}

function verifyCommit({ number: pr, headRefOid: commit }: PullRequest): void {
  moveCard(root, String(number), BOARD.inProgress)
  const review = externalReview(root, pr)?.id ?? null
  const found = runPhase<Verification>(
    'verify',
    commit,
    VERIFICATION_SCHEMA,
    (ticket, experts, folder) =>
      verifyPrompt(
        number,
        ticket,
        {
          pr,
          commit,
          review,
          database: `${databasesOf(folder)}verify`,
          ports,
        },
        experts,
      ),
  )
  if (!found) return
  gh(
    root,
    'pr',
    'comment',
    String(pr),
    '--body',
    verificationComment(found.answer, commit, found.invoked),
  )
}

// Verifies the last commit of the PR. If something has to be fixed, the agent
// that built it gets one round, and the new commit is verified again.
function verify(): void {
  for (;;) {
    const pr = thePullRequest()
    const verifications = () => verificationsOf(root, pr.number)
    until(
      'verify',
      () => verifications().some(({ commit }) => commit === pr.headRefOid),
      () => verifyCommit(pr),
    )
    const all = verifications()
    const last = all.at(-1)
    if (!last || last.mustFix === 0 || all.length > 1) return
    const verification = runsOf(({ phase }) => phase === 'verify').at(-1)
    if (hasEndedRound(verification?.run.startedAt ?? '')) return
    say(`Hay ${last.mustFix} fallos que arreglar.`)
    if (!resumeBuilder('--verification', String(last.id))) return
    if (thePullRequest().headRefOid === pr.headRefOid) return
  }
}

// ---- Cerrar

const readList = (): string =>
  (
    JSON.parse(
      gh(root, 'issue', 'view', String(OPEN_LIST), '--json', 'body'),
    ) as { body: string }
  ).body

function close(): void {
  const { number: pr, headRefOid: commit } = thePullRequest()
  until(
    'close',
    () => closedFor(thePullRequest().body) === commit,
    () => {
      const verification = verificationsOf(root, pr).at(-1)
      if (!verification) return
      const review = externalReview(root, pr)?.id ?? null
      const item = listItem(readList(), number)
      const closed = runPhase<Closing>(
        'close',
        'origin/main',
        CLOSING_SCHEMA,
        (ticket) =>
          closePrompt(number, ticket, { pr, review, verification, item }),
      )
      if (!closed) return
      const description = closedDescription(
        closed.answer,
        thePullRequest().body,
        number,
        commit,
        verification,
      )
      if (!description) return
      // The list goes first: the description carries the mark that says the
      // phase is done.
      if (item !== null) {
        const next = withoutNames(closed.answer.list_item ?? '').trimEnd()
        const list = readList()
        if (!next || !isSameItem(item, next) || !list.includes(item)) return
        if (next !== item)
          gh(
            root,
            'issue',
            'edit',
            String(OPEN_LIST),
            '--body',
            list.replace(item, () => next),
          )
      }
      gh(root, 'pr', 'edit', String(pr), '--body', description)
    },
  )
}

try {
  say(`Cadena del #${number}, en la rama \`${branch}\`.`)
  moveCard(root, String(number), BOARD.inProgress)
  decide()
  build()
  verify()
  close()
  moveCard(root, String(number), BOARD.inReview)
  say('La PR está lista para David.')
} catch (error) {
  // GitHub or git do not answer: nobody has failed. The same order goes on.
  say(`Se corta: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
