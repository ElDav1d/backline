// The lint rules of the web's architecture and of the glossary's vocabulary.
// Each message names the guide that explains the rule.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import type { Rule, SourceCode } from 'eslint'
import ts from 'typescript'

const ROOT = import.meta.dirname
const REPOSITORY = join(ROOT, '..', '..')
const GLOSSARY = join(REPOSITORY, 'GLOSSARY.md')

const ROLES = 'docs/agents/web.md, «Los cuatro papeles de un recorrido»'
const PRESENTS = 'docs/agents/web.md, «La web solo presenta»'
const NAMES = 'GLOSSARY.md, «En el código»'
const STYLES = 'docs/agents/web/styles.md, «Los estilos»'
const TERNARIES = 'docs/agents/web/conditionals.md, «Los ternarios»'
const FOLDERS = 'docs/agents/web.md, «Una carpeta por pantalla»'
const NULLISH = 'docs/agents/web/conditionals.md, «Los `?.` y los `??`»'
const SCREENS = 'docs/agents/web.md, «La pantalla no declara funciones»'
const NO_LOGIC = 'docs/agents/web.md, «Los cuatro papeles de un recorrido»'

// A path relative to the web's root, with `/` on every system.
function fromRoot(file: string): string {
  return relative(ROOT, file).split(sep).join('/')
}

type Role = 'data' | 'model' | 'views' | 'ui' | 'screen' | 'test' | 'other'

interface Place {
  // The journey the file belongs to, if any.
  feature: string | null
  role: Role
  route: boolean
}

function placeOf(path: string): Place {
  const route = path.startsWith('app/')
  const test = /(^|\/)__tests__\/|\.test\.tsx?$/.test(path)
  const match = /^src\/features\/([^/]+)\/(.+)$/.exec(path)
  if (!match) return { feature: null, role: test ? 'test' : 'other', route }
  const [, feature = '', inside = ''] = match
  if (test) return { feature, role: 'test', route }
  const folder = inside.includes('/') ? inside.split('/')[0] : null
  if (
    folder === 'data' ||
    folder === 'model' ||
    folder === 'views' ||
    folder === 'ui'
  )
    return { feature, role: folder, route }
  // The root of a journey: its index and its public entry.
  if (folder === null) return { feature, role: 'screen', route }
  // The folder of a screen: the name of the file says what it is. The screen
  // and the hooks that coordinate it are the screen; the rest is view.
  const file = inside.split('/').pop() ?? ''
  const isScreen = /Screen(\.tsx)?$|^use[A-Z]/.test(file)
  return { feature, role: isScreen ? 'screen' : 'views', route }
}

// Where an import leads: a path relative to the web's root, or a package.
type Target = { path: string } | { pkg: string }

function targetOf(file: string, source: string): Target {
  if (source.startsWith('@/'))
    return { path: fromRoot(join(ROOT, 'src', source.slice(2))) }
  if (source.startsWith('.'))
    return { path: fromRoot(join(dirname(file), source)) }
  return { pkg: source }
}

function isPackage(target: Target, names: RegExp): boolean {
  return 'pkg' in target && names.test(target.pkg)
}

interface Journey {
  feature: string
  role: Role
  // Whether the import comes in through the journey's index or its public
  // entry.
  entry: boolean
}

// The journey and the role an import leads to, if it leads into one.
function journeyOf(target: Target): Journey | null {
  if (!('path' in target)) return null
  const match = /^src\/features\/([^/]+)(?:\/(.+?))?(?:\.[cm]?[jt]sx?)?$/.exec(
    target.path,
  )
  if (!match) return null
  const [, feature = '', inside = 'index'] = match
  const { role } = placeOf(`src/features/${feature}/${inside}`)
  return { feature, role, entry: inside === 'index' || inside === 'public' }
}

// The modules an import names: static, re-exported and dynamic.
function onImport(
  report: (node: Rule.Node, source: string) => void,
): Rule.RuleListener {
  return {
    ImportDeclaration(node) {
      report(node, String(node.source.value))
    },
    ExportNamedDeclaration(node) {
      if (node.source) report(node, String(node.source.value))
    },
    ExportAllDeclaration(node) {
      report(node, String(node.source.value))
    },
    ImportExpression(node) {
      if (node.source.type === 'Literal')
        report(node, String(node.source.value))
    },
  }
}

const REACT = /^(react|react-dom|next|ui|@tanstack\/react-[^/]+)(\/.*)?$/
// What a file of `ui/` may import besides the files of its own `ui/`.
const UI_ALLOWED = /^(react|ui)(\/.*)?$/
const DATA_CACHE = /^@tanstack\/react-query(\/.*)?$/

// Why a file in `place` may not import `source`, if it may not. The import
// rule of docs/agents/web.md, line by line, and the plan's rule for what is
// shared.
function refusalOf(
  path: string,
  place: Place,
  target: Target,
  source: string,
): string | null {
  const into = journeyOf(target)
  if (path.startsWith('src/shared/') && place.role !== 'test' && into)
    return `Lo compartido no importa de ningún recorrido. docs/discovery/05-plan.md, «\`shared/\` no importa de ningún recorrido».`
  if (place.role === 'model') {
    if (isPackage(target, REACT))
      return `El modelo es TypeScript sin React: no importa \`${source}\`. ${ROLES}.`
    if (into && (into.feature !== place.feature || into.role !== 'model'))
      return `El modelo no importa a nadie: ni a otro papel de su recorrido ni a otro recorrido. ${ROLES}.`
  }
  if (place.role === 'views') {
    if (
      isPackage(target, DATA_CACHE) ||
      (into?.feature === place.feature && into.role === 'data')
    )
      return `Una vista no pide datos: lo recibe todo por propiedades desde la pantalla. ${ROLES}.`
    if (into && into.feature !== place.feature)
      return `Una vista no importa otro recorrido, tampoco por su índice: lo recibe todo por propiedades desde la pantalla. ${ROLES}.`
    if (
      into &&
      into.role !== 'model' &&
      into.role !== 'views' &&
      into.role !== 'ui'
    )
      return `Una vista importa solo el modelo, su \`ui/\` y los componentes UI, no la pantalla ni otro papel. ${ROLES}.`
  }
  if (place.role === 'ui') {
    const own = into?.feature === place.feature && into.role === 'ui'
    if (!own && !isPackage(target, UI_ALLOWED))
      return `Un fichero de \`ui/\` importa solo React, los componentes UI y otros ficheros de su \`ui/\`, CSS incluido: no importa \`${source}\`. ${ROLES}.`
  }
  if (
    into &&
    (place.feature !== null || place.route) &&
    into.feature !== place.feature &&
    !into.entry
  )
    return `Un recorrido no importa las tripas de otro: entra por su índice, o por \`public.ts\` desde una página pública. ${ROLES}.`
  return null
}

const layers: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const file = context.filename
    const path = fromRoot(file)
    const place = placeOf(path)
    return onImport((node, source) => {
      const message = refusalOf(path, place, targetOf(file, source), source)
      if (message) context.report({ node, message })
    })
  },
}

// Drivers and clients of a database. The web reads everything from the API.
const DATABASES =
  /^(pg|postgres|mysql2?|sqlite3|better-sqlite3|node:sqlite|mongodb|mongoose|redis|ioredis|@prisma\/client|drizzle-orm|kysely|knex|typeorm|sequelize|@vercel\/postgres|@neondatabase\/serverless)(\/.*)?$/

// The sign that a rule of the business has slipped into the web: a function
// that decides whether someone may do something.
const DECIDES_PERMISSION =
  /^(can|may)[A-Z]|^(is|are)(Allowed|Permitted)|^hasPermission/

// The name a key or a property is written with, as a name or as a string.
function keyName(
  key: { type: string; name?: string; value?: unknown },
  computed: boolean,
): string | null {
  if (
    (key.type === 'Identifier' || key.type === 'PrivateIdentifier') &&
    !computed
  )
    return key.name ?? null
  if (key.type === 'Literal' && typeof key.value === 'string') return key.value
  return null
}

function isFunction(node: { type: string } | null | undefined): boolean {
  return (
    node?.type === 'ArrowFunctionExpression' ||
    node?.type === 'FunctionExpression'
  )
}

const presentationOnly: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const decides = (name: string | null, node: Rule.Node) => {
      if (name && DECIDES_PERMISSION.test(name))
        context.report({
          node,
          message: `\`${name}\` decide si alguien puede hacer algo, y eso es del servidor: la API dice qué acciones tiene permitidas quien mira. ${PRESENTS}.`,
        })
    }
    const database = (name: string | null, node: Rule.Node) => {
      if (name === 'DATABASE_URL')
        context.report({
          node,
          message: `La web no accede a la base de datos: todo dato pasa por la API. ${PRESENTS}.`,
        })
    }
    return {
      ...onImport((node, source) => {
        if (DATABASES.test(source))
          context.report({
            node,
            message: `La web no accede a la base de datos: todo dato pasa por la API. ${PRESENTS}.`,
          })
      }),
      ExpressionStatement(node) {
        if ((node as { directive?: string }).directive === 'use server')
          context.report({
            node,
            message: `La web no tiene acciones de servidor: toda escritura pasa por la API. ${PRESENTS}.`,
          })
      },
      // `process.env.DATABASE_URL` and `process.env['DATABASE_URL']`.
      MemberExpression(node) {
        database(keyName(node.property, node.computed), node)
      },
      Property(node) {
        const name = keyName(node.key, node.computed)
        // `const { DATABASE_URL } = process.env`.
        if (node.parent.type === 'ObjectPattern') database(name, node)
        // `{ canDelete: () => true }` and `{ canDelete() {} }`.
        else if (isFunction(node.value)) decides(name, node)
      },
      MethodDefinition(node) {
        decides(keyName(node.key, node.computed), node)
      },
      PropertyDefinition(node) {
        if (isFunction(node.value))
          decides(keyName(node.key, node.computed), node)
      },
      FunctionDeclaration(node) {
        // `export default function () {}` has no name.
        const id = node.id as { name: string } | null
        if (id) decides(id.name, node)
      },
      VariableDeclarator(node) {
        if (node.id.type === 'Identifier' && isFunction(node.init))
          decides(node.id.name, node)
      },
    }
  },
}

interface Synonym {
  // The glossary's term and its one name in the code.
  term: string
  name: string
}

// The synonyms the glossary forbids: the words in backticks of every sentence
// of a note that starts with «No» or «Tampoco».
export function synonymsOf(glossary: string): Map<string, Synonym> {
  const synonyms = new Map<string, Synonym>()
  const section = glossary.split(/^## En el código$/m)[1]?.split(/^## /m)[0]
  for (const line of (section ?? '').split('\n')) {
    const cells = line.split('|').map((cell) => cell.trim())
    const [, term = '', code = '', note = ''] = cells
    const name = /^`([^`]+)`$/.exec(code)?.[1]
    if (!name) continue
    for (const sentence of note.split(/\.\s+/))
      if (/^(No|Tampoco)\s/.test(sentence))
        for (const [, word = ''] of sentence.matchAll(/`([^`]+)`/g))
          synonyms.set(word, { term, name })
  }
  return synonyms
}

// The words of a name: `gigSheet`, `GigSheet`, `gig_sheet` and `gig-sheet`
// are all `gig` and `sheet`.
function wordsOf(name: string): string[] {
  return name
    .split(/[^A-Za-z0-9]+/)
    .flatMap((part) => part.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) ?? [])
    .map((word) => word.toLowerCase())
}

// A forbidden word that is also a technical one keeps its technical sense in
// the code that speaks that technology. The paths are relative to the
// repository: the UI package lints its names with this rule too.
const HTTP =
  /^apps\/web\/src\/(features\/[^/]+\/data|shared\/api|testing)\/|\/__tests__\/|\.test\.tsx?$/
const HTTP_SENSE = {
  where: HTTP,
  sense: 'HTTP, en el papel de datos, en `src/shared/api/` y en las pruebas',
}
// The event of the interface: everywhere in the web but the model, the data
// role and `src/shared/api/`, and everywhere in the UI package.
const INTERFACE =
  /^apps\/web\/(?!src\/(features\/[^/]+\/(model|data)|shared\/api)\/)|^packages\/ui\//
// Keyed by strings: as names, the keys would break the rule they belong to.
const TECHNICAL = new Map([
  ['request', HTTP_SENSE],
  ['response', HTTP_SENSE],
  [
    'event',
    {
      where: INTERFACE,
      sense:
        'evento de la interfaz, fuera del modelo, del papel de datos y de `src/shared/api/`',
    },
  ],
])

let glossarySynonyms: Map<string, Synonym> | undefined

const vocabulary: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    glossarySynonyms ??= synonymsOf(readFileSync(GLOSSARY, 'utf8'))
    const synonyms = glossarySynonyms
    const path = relative(REPOSITORY, context.filename).split(sep).join('/')
    const check = (
      name: string,
      node: Extract<Rule.ReportDescriptor, { node: unknown }>['node'],
    ) => {
      for (const word of wordsOf(name)) {
        // A plural is the same word.
        const forbidden = [
          word,
          word.replace(/s$/, ''),
          word.replace(/es$/, ''),
        ].find((singular) => synonyms.has(singular))
        const found = forbidden && synonyms.get(forbidden)
        if (!forbidden || !found) continue
        const technical = TECHNICAL.get(forbidden)
        if (technical?.where.test(path)) continue
        const sense = technical
          ? ` Solo vale con su sentido de ${technical.sense}.`
          : ''
        context.report({
          node,
          message: `\`${name}\`: \`${forbidden}\` es un sinónimo prohibido de ${found.term}, que en el código es \`${found.name}\`.${sense} ${NAMES}.`,
        })
      }
    }
    const key = (node: Rule.Node & { key: unknown; computed: boolean }) => {
      const named = node.key as { type: string; name?: string }
      if (
        !node.computed &&
        (named.type === 'Identifier' || named.type === 'PrivateIdentifier') &&
        named.name
      )
        check(named.name, node)
    }
    return {
      Program(node) {
        for (const segment of path.split('/')) check(segment, node)
        for (const scope of context.sourceCode.scopeManager.scopes)
          for (const variable of scope.variables)
            for (const definition of variable.defs) {
              const spec = definition.node as {
                type: string
                imported?: { name?: string; value?: string }
              }
              const imported = spec.imported?.name ?? spec.imported?.value
              if (spec.type === 'ImportSpecifier' && imported === variable.name)
                continue
              check(variable.name, definition.name)
            }
      },
      Property(node) {
        if (node.parent.type === 'ObjectExpression' && !node.shorthand)
          key(node)
      },
      PropertyDefinition: key,
      MethodDefinition: key,
      // Members of an interface or of a type literal, which ESTree lacks.
      'TSPropertySignature, TSMethodSignature'(node: Rule.Node) {
        key(node as Rule.Node & { key: unknown; computed: boolean })
      },
    }
  },
}

// The rules of the web's testing guide that a program can see. Each message
// names the page of the guide where the rule lives.

const GUIDE = 'docs/agents/testing/web'
const STRUCTURE = `${GUIDE}/style-rules/structure.md`
const QUERIES = `${GUIDE}/style-rules/queries.md`
const ASSERTIONS = `${GUIDE}/style-rules/assertion-syntax.md`
const WAITS = `${GUIDE}/style-rules/async-waitfor.md`
const MOCKS = `${GUIDE}/style-rules/mock-restore.md`
const WRITTEN = `${GUIDE}/style-rules/hardcoded-values.md`
const HELPERS = `${GUIDE}/patterns/interaction-helpers.md`
const NETWORK_VARIANTS = `${GUIDE}/patterns/api-mocks.md`

// The modules of the framework that a test may replace: the ones that touch
// the navigation or the environment. docs/agents/testing/web/patterns/next-mocks.md.
const FRAMEWORK_MODULES = ['next/navigation', 'next/cache', 'next/server']

const QUERY = /^(get|query|find)(All)?By[A-Z]\w*$/
const TEXT_QUERY = /^(get|query|find)(All)?ByText$/
const TEXT_WAIT = /^find(All)?ByText$/
const PERCEIVED_BY_HOW_IT_IS_MADE = new Set([
  'toHaveClass',
  'toHaveStyle',
  'toMatchSnapshot',
  'toMatchInlineSnapshot',
  'toMatchFileSnapshot',
])
const HELPERS_MODULE = /(^|\/)helpers(\.tsx?)?$/

type Node = Rule.Node
type Call = Extract<Node, { type: 'CallExpression' }>
type Expression = Call['callee']
type CallNode = Extract<Expression, { type: 'CallExpression' }>
type Variable = ReturnType<
  Rule.RuleContext['sourceCode']['getDeclaredVariables']
>[number]
type Scope = ReturnType<Rule.RuleContext['sourceCode']['getScope']>

function isCall(node: { type: string } | null | undefined): node is CallNode {
  return node?.type === 'CallExpression'
}

// The name a function is called by: `waitFor()` gives `waitFor`, and
// `screen.getByRole()` gives `getByRole`.
function calledName(call: CallNode): string | null {
  const { callee } = call
  if (callee.type === 'Identifier') return callee.name
  if (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.property.type === 'Identifier'
  )
    return callee.property.name
  return null
}

// The name a method is called on: `screen.debug()` gives `screen`.
function calledOn(call: CallNode): string | null {
  const { callee } = call
  if (callee.type === 'MemberExpression' && callee.object.type === 'Identifier')
    return callee.object.name
  return null
}

// The name under a chain of members and calls: `describe.each(table)(…)`
// gives `describe`.
function baseName(call: CallNode): string | null {
  let callee: Expression = call.callee
  while (callee.type === 'MemberExpression' || callee.type === 'CallExpression')
    callee = callee.type === 'MemberExpression' ? callee.object : callee.callee
  return callee.type === 'Identifier' ? callee.name : null
}

// A query of Testing Library, awaited or not.
function isQuery(node: { type: string }, names: RegExp = QUERY): boolean {
  const call =
    node.type === 'AwaitExpression'
      ? (node as Extract<Node, { type: 'AwaitExpression' }>).argument
      : node
  return isCall(call) && names.test(calledName(call) ?? '')
}

function variableOf(scope: Scope | null, name: string): Variable | null {
  for (let current = scope; current; current = current.upper) {
    const variable = current.set.get(name)
    if (variable) return variable
  }
  return null
}

function isHelpersFile(file: string): boolean {
  return /(^|[/\\])helpers\.tsx?$/.test(file)
}

// A helper: a function imported from a `helpers` file or, inside one, a
// function declared at its top level.
function isHelper(variable: Variable | null, file: string): boolean {
  const definition = variable?.defs[0]
  if (!variable || !definition) return false
  if (definition.type === 'ImportBinding')
    return HELPERS_MODULE.test(String(definition.parent.source.value))
  if (!isHelpersFile(file) || variable.scope.type !== 'module') return false
  if (definition.type === 'FunctionName') return true
  return definition.type === 'Variable' && isFunction(definition.node.init)
}

// Something the person does: a method of `userEvent`, of `fireEvent`, of the
// `user` that `userEvent.setup()` gives, or a helper.
function isAction(context: Rule.RuleContext, call: CallNode): boolean {
  const scope = context.sourceCode.getScope(call)
  if (call.callee.type === 'Identifier')
    return (
      call.callee.name === 'fireEvent' ||
      isHelper(variableOf(scope, call.callee.name), context.filename)
    )
  const on = calledOn(call)
  if (!on) return false
  if (on === 'userEvent' || on === 'fireEvent') return true
  const declared = variableOf(scope, on)?.defs[0]?.node as
    { init?: { type: string } | null } | undefined
  const setup = declared?.init
  return Boolean(
    setup &&
    isCall(setup) &&
    calledOn(setup) === 'userEvent' &&
    calledName(setup) === 'setup',
  )
}

// Whether `node` is inside the callback of a `waitFor`.
function insideWaitFor(context: Rule.RuleContext, node: Node): boolean {
  const ancestors = context.sourceCode.getAncestors(node)
  return ancestors.some((ancestor, index) => {
    const next = ancestors[index + 1] ?? node
    return (
      isCall(ancestor) &&
      calledName(ancestor) === 'waitFor' &&
      ancestor.arguments[0] === next
    )
  })
}

// Whether a node holds, anywhere inside, a node that passes `test`.
function holds(
  context: Rule.RuleContext,
  root: { type: string },
  test: (node: { type: string }) => boolean,
): boolean {
  if (test(root)) return true
  const keys = context.sourceCode.visitorKeys[root.type] ?? []
  return keys.some((key) => {
    const child = (root as unknown as Record<string, unknown>)[key]
    const children = Array.isArray(child) ? child : [child]
    return children.some(
      (node) =>
        typeof node === 'object' &&
        node !== null &&
        'type' in node &&
        holds(context, node as { type: string }, test),
    )
  })
}

// One rule of the guide: what it rejects, and the page that explains it.
function guard(
  page: string,
  create: (
    report: (node: Node, message: string) => void,
    context: Rule.RuleContext,
  ) => Rule.RuleListener,
): Rule.RuleModule {
  return {
    meta: { type: 'problem', schema: [] },
    create(context) {
      return create((node, message) => {
        context.report({ node, message: `${message} ${page}.` })
      }, context)
    },
  }
}

const flatTests = guard(STRUCTURE, (report) => ({
  CallExpression(node) {
    const name = baseName(node)
    if (
      (name === 'describe' || name === 'suite') &&
      node.callee.type !== 'CallExpression'
    )
      report(
        node,
        'Las pruebas no se agrupan con `describe()`: todas van en el primer nivel, con `it()`. Si el fichero crece, se parte en ficheros.',
      )
  },
}))

const textDoesNotLocate = guard(QUERIES, (report, context) => {
  // Whether what the text found is used to locate: to narrow with `within()`
  // or to act on.
  const locates = (node: Node) => {
    const parent = node.parent
    return (
      isCall(parent) &&
      parent.arguments.includes(node as never) &&
      (calledName(parent) === 'within' || isAction(context, parent))
    )
  }
  const LOCATES =
    'El texto comprueba contenido, nunca localiza: lo que se acota con `within()` o sobre lo que se actúa se localiza por rol y nombre accesible.'
  return {
    CallExpression(node) {
      if (!isQuery(node, TEXT_QUERY)) return
      const found: Node =
        node.parent.type === 'AwaitExpression' ? node.parent : node
      if (
        found.parent.type === 'ExpressionStatement' &&
        TEXT_WAIT.test(calledName(node) ?? '')
      )
        report(
          node,
          'Una espera por texto se cuelga cuando cambia el rótulo: para saber que la pantalla ya ha pintado se espera por rol y nombre accesible.',
        )
      if (locates(found)) report(node, LOCATES)
      if (found.parent.type !== 'VariableDeclarator') return
      for (const variable of context.sourceCode.getDeclaredVariables(
        found.parent,
      ))
        for (const reference of variable.references)
          if (!reference.init && locates(reference.identifier as Node))
            report(reference.identifier as Node, LOCATES)
    },
  }
})

const perceivedState = guard(ASSERTIONS, (report) => {
  const MESSAGE =
    'El estado se comprueba por lo que la persona percibe, con su atributo ARIA: no con una clase, un estilo, un `data-state` ni una instantánea.'
  return {
    CallExpression(node) {
      if (PERCEIVED_BY_HOW_IT_IS_MADE.has(calledName(node) ?? ''))
        report(node, MESSAGE)
    },
    Literal(node) {
      if (node.value === 'data-state') report(node, MESSAGE)
    },
    MemberExpression(node) {
      if (
        node.object.type === 'MemberExpression' &&
        keyName(node.object.property, node.object.computed) === 'dataset' &&
        keyName(node.property, node.computed) === 'state'
      )
        report(node, MESSAGE)
    },
  }
})

const waits = guard(WAITS, (report, context) => ({
  CallExpression(node) {
    const name = calledName(node)
    if (name === 'setTimeout')
      report(
        node,
        'Lo que llega después se espera con `findBy` o `waitFor`, nunca con un temporizador. Lo que depende del tiempo, con el reloj simulado de Vitest.',
      )
    if (name === 'waitFor') {
      if (node.parent.type !== 'AwaitExpression')
        report(
          node,
          'Un `waitFor` va siempre con `await`: sin él, la prueba sigue sin esperar.',
        )
      const [callback] = node.arguments
      const expects = (inner: { type: string }) =>
        isCall(inner) && baseName(inner) === 'expect'
      if (!callback || !holds(context, callback, expects))
        report(
          node,
          'Dentro de un `waitFor` siempre hay un `expect`: sin él, no comprueba nada.',
        )
      if (insideWaitFor(context, node))
        report(node, 'Los `waitFor` no se anidan: van uno detrás de otro.')
    } else if (isAction(context, node) && insideWaitFor(context, node))
      report(
        node,
        'Dentro de un `waitFor` no se actúa, solo se comprueba: la acción va antes, y una sola vez.',
      )
  },
}))

const networkWithMsw = guard(MOCKS, (report) => ({
  CallExpression(node) {
    if (calledOn(node) !== 'vi') return
    const [first, second] = node.arguments
    const replaces =
      (calledName(node) === 'spyOn' &&
        second?.type === 'Literal' &&
        second.value === 'fetch') ||
      (calledName(node) === 'stubGlobal' &&
        first?.type === 'Literal' &&
        first.value === 'fetch')
    if (replaces)
      report(
        node,
        'La red se simula con MSW, nunca con un espía sobre `fetch`.',
      )
  },
}))

const frameworkMocksOnly = guard(MOCKS, (report) => ({
  CallExpression(node) {
    const name = calledName(node)
    if (calledOn(node) !== 'vi' || (name !== 'mock' && name !== 'doMock'))
      return
    const [first] = node.arguments
    const module =
      first?.type === 'ImportExpression' ? first.source : (first ?? null)
    const path =
      module?.type === 'Literal' && typeof module.value === 'string'
        ? module.value
        : null
    if (!path || !FRAMEWORK_MODULES.includes(path))
      report(
        node,
        `Lo nuestro no se sustituye: \`vi.mock()\` solo vale para un módulo del framework de la lista, que es ${FRAMEWORK_MODULES.map((name) => `\`${name}\``).join(', ')}. Los dobles del framework, en ${GUIDE}/patterns/next-mocks.md.`,
      )
  },
}))

const writtenValues = guard(WRITTEN, (report, context) =>
  onImport((node, source) => {
    const target = targetOf(context.filename, source)
    if ('path' in target && target.path.startsWith('src/shared/texts/'))
      report(
        node,
        'Una prueba de página no lee el fichero de textos: el texto esperado se escribe a mano.',
      )
  }),
)

const noDebug = guard(QUERIES, (report) => ({
  CallExpression(node) {
    if (calledOn(node) === 'screen' && calledName(node) === 'debug')
      report(node, '`screen.debug()` no se deja en la prueba.')
  },
}))

const namedElements = guard(QUERIES, (report) => ({
  CallExpression(node) {
    for (const argument of node.arguments)
      if (isQuery(argument))
        report(
          argument as Node,
          'Una consulta no se pasa directamente a `expect()`, a `within()` ni a una acción: el elemento se guarda antes en una constante con un nombre que dice qué es.',
        )
  },
}))

const interactionInHelpers = guard(HELPERS, (report, context) => ({
  ImportDeclaration(node) {
    if (
      node.source.value === '@testing-library/user-event' &&
      !isHelpersFile(context.filename)
    )
      report(
        node,
        'Una prueba no llama a `userEvent`: toda acción de la persona va en un helper de `helpers.ts`.',
      )
  },
  CallExpression(node) {
    if (calledOn(node) === 'userEvent' && calledName(node) !== 'setup')
      report(
        node,
        'Cada helper crea su `user` con `userEvent.setup()`: no se llama a `userEvent` directamente.',
      )
  },
}))

const namedNetworkVariants = guard(NETWORK_VARIANTS, (report, context) => ({
  CallExpression(node) {
    if (calledOn(node) !== 'server' || calledName(node) !== 'use') return
    const inTest = context.sourceCode.getAncestors(node).some((ancestor) => {
      if (!isCall(ancestor)) return false
      const name = baseName(ancestor)
      return name === 'it' || name === 'test'
    })
    if (inTest)
      report(
        node,
        'Una variante de red no se escribe dentro de un `it()`: va en una función `with…()` con nombre, al principio del fichero.',
      )
  },
}))

const helpersDoNotChain = guard(HELPERS, (report, context) => {
  if (!isHelpersFile(context.filename)) return {}
  return {
    CallExpression(node) {
      if (node.callee.type !== 'Identifier') return
      const scope = context.sourceCode.getScope(node)
      if (isHelper(variableOf(scope, node.callee.name), context.filename))
        report(
          node,
          'Un helper no llama a otro helper: los pasos van a la vista en cada prueba.',
        )
    },
  }
})

// Libraries that compose class names. The styles are CSS Modules, and a
// variant is a data attribute, so there is nothing left to compose.
const CLASS_LIBRARIES =
  /^(clsx|classnames|class-variance-authority|tailwind-merge)(\/.*)?$/

const noClassLibraries: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    return onImport((node, source) => {
      if (CLASS_LIBRARIES.test(source))
        context.report({
          node,
          message: `No se importa \`${source}\`: una clase no se compone, y el estado va en un atributo. ${STYLES}.`,
        })
    })
  },
}

// Whether an expression reads a class of the styles module: `styles.root`.
function isStylesAccess(node: {
  type: string
  object?: { type: string; name?: string }
  computed?: boolean
}): boolean {
  return (
    node.type === 'MemberExpression' &&
    !node.computed &&
    node.object?.type === 'Identifier' &&
    node.object.name === 'styles'
  )
}

// The JSX nodes of an attribute, as far as this rule reads them.
interface ClassNameAttribute {
  name: { type: string; name?: string }
  value: {
    type: string
    expression?: Parameters<typeof isStylesAccess>[0]
  } | null
}

const classNameIsStyles: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    return {
      JSXAttribute(node: Rule.Node) {
        const { name, value } = node as unknown as ClassNameAttribute
        if (name.type !== 'JSXIdentifier' || name.name !== 'className') return
        const access =
          value?.type === 'JSXExpressionContainer' &&
          value.expression !== undefined &&
          isStylesAccess(value.expression)
        if (!access)
          context.report({
            node,
            message: `\`className\` es solo un acceso al módulo de estilos, como \`styles.root\`: sin cadenas, plantillas, ternarios ni concatenaciones. ${STYLES}.`,
          })
      },
    }
  },
}

// The nodes of the syntax tree, as far as the ternary rules read them.
interface Syntax {
  type: string
  parent?: Syntax | null
  operator?: string
  name?: string
  value?: unknown
  test?: Syntax
  consequent?: Syntax
  alternate?: Syntax
  left?: Syntax
  right?: Syntax
}

// Whether an expression is `null` or `undefined`: nothing, not a value.
function isNothing(node: Syntax | null | undefined): boolean {
  if (!node) return false
  if (node.type === 'Literal') return node.value === null
  return node.type === 'Identifier' && node.name === 'undefined'
}

// Where one expression ends: a function, or a piece of JSX, has its own.
const OWN_EXPRESSION = new Set([
  'ArrowFunctionExpression',
  'FunctionExpression',
  'FunctionDeclaration',
  'JSXElement',
  'JSXFragment',
  'JSXExpressionContainer',
])

// The nodes right under a node.
function childrenOf(node: Syntax, keys: SourceCode.VisitorKeys): Syntax[] {
  return (keys[node.type] ?? [])
    .flatMap((key) => (node as unknown as Record<string, unknown>)[key])
    .filter((one): one is Syntax => typeof one === 'object' && one !== null)
}

// Whether a node is, or holds in its own expression at any depth, one that
// the condition looks for.
function expressionHolds(
  node: Syntax,
  keys: SourceCode.VisitorKeys,
  isWanted: (one: Syntax) => boolean,
): boolean {
  if (isWanted(node)) return true
  if (OWN_EXPRESSION.has(node.type)) return false
  return childrenOf(node, keys).some((child) =>
    expressionHolds(child, keys, isWanted),
  )
}

// Whether a node holds a `??`, `||` or `&&` in its own expression, at any
// depth.
function holdsLogical(
  node: Syntax | null | undefined,
  keys: SourceCode.VisitorKeys,
): boolean {
  if (!node) return false
  return expressionHolds(node, keys, ({ type }) => type === 'LogicalExpression')
}

// Whether a ternary is inside a `??`, `||` or `&&` of its own expression.
function isInLogical(node: Syntax): boolean {
  for (let up = node.parent; up; up = up.parent) {
    if (up.type === 'LogicalExpression') return true
    if (OWN_EXPRESSION.has(up.type) || up.type.endsWith('Statement'))
      return false
  }
  return false
}

// Whether a node is inside a JSX attribute, at any depth.
function isInAttribute(node: Syntax): boolean {
  for (let up = node.parent; up; up = up.parent)
    if (up.type === 'JSXAttribute' || up.type === 'JSXSpreadAttribute')
      return true
  return false
}

// A ternary is never inside another one. There is no way out: the rule
// cannot be turned off with a comment, see `no-restricted-disable` in the
// configuration.
const noNestedTernary: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    return {
      ConditionalExpression(node: Rule.Node) {
        for (let up = node.parent as Syntax | null; up; up = up.parent ?? null)
          if (up.type === 'ConditionalExpression') {
            context.report({
              node,
              message: `Un ternario no se anida, y esta regla no se salta con un comentario: lo decide una función con \`if\` y \`return\` temprano. ${TERNARIES}.`,
            })
            return
          }
      },
    }
  },
}

// The other three ways to write a ternary that is hard to read. A simple
// one, between two short things and on one line, is left alone.
const readableTernaries: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const keys = context.sourceCode.visitorKeys
    return {
      ConditionalExpression(node: Rule.Node) {
        const ternary = node as unknown as Syntax
        const report = (message: string) => {
          context.report({ node, message: `${message} ${TERNARIES}.` })
        }
        if (isNothing(ternary.consequent) || isNothing(ternary.alternate))
          report(
            'Un ternario no elige entre algo y nada: para pintar o no, `&&` con un booleano a la izquierda, y para un valor, una función con `if` y `return` temprano.',
          )
        else if (
          isInLogical(ternary) ||
          holdsLogical(ternary.test, keys) ||
          holdsLogical(ternary.consequent, keys) ||
          holdsLogical(ternary.alternate, keys)
        )
          report(
            'Un ternario no se mezcla con `??`, `||` ni `&&`: se parte en pasos con nombre, o lo decide una función.',
          )
        else if (isInAttribute(ternary))
          report(
            'Dentro de un atributo no se decide: el valor llega ya decidido, con nombre.',
          )
      },
    }
  },
}

// A `??`, or the `??=` that assigns with it.
const isNullish = (node: Syntax) =>
  (node.type === 'LogicalExpression' && node.operator === '??') ||
  (node.type === 'AssignmentExpression' && node.operator === '??=')
const isChain = (node: Syntax) => node.type === 'ChainExpression'

// Where the climb from a `??` to the rest of its expression ends.
function endsExpression(node: Syntax): boolean {
  return (
    OWN_EXPRESSION.has(node.type) ||
    /(Statement|Declarator|Definition|Pattern)$/.test(node.type) ||
    node.type === 'AssignmentExpression'
  )
}

// What a node puts together with one of its children in a single expression.
// The other properties of an object, the other items of an array and the
// other arguments of a call are expressions of their own.
function besides(
  node: Syntax,
  child: Syntax,
  keys: SourceCode.VisitorKeys,
): Syntax[] {
  if (node.type === 'ObjectExpression' || node.type === 'ArrayExpression')
    return []
  const { callee } = node as unknown as { callee?: Syntax }
  if (callee) return callee === child ? [] : [callee]
  return childrenOf(node, keys).filter((one) => one !== child)
}

// A `??` on its own is read at a glance. Next to a `?.`, or to another `??`,
// it has to be worked out. There is no way out: the rule cannot be turned off
// with a comment, see `no-restricted-disable` in the configuration.
const readableNullish: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const keys = context.sourceCode.visitorKeys
    return {
      ':matches(LogicalExpression, AssignmentExpression)'(node: Rule.Node) {
        const nullish = node as unknown as Syntax
        if (!isNullish(nullish)) return
        const inside = childrenOf(nullish, keys)
        const chained = inside.some((one) =>
          expressionHolds(one, keys, isNullish),
        )
        let nextToChain = inside.some((one) =>
          expressionHolds(one, keys, isChain),
        )
        let child = nullish
        for (let up = nullish.parent; up; child = up, up = up.parent) {
          // The outer `??` holds this one, and is the one reported.
          if (isNullish(up)) return
          if (endsExpression(up)) break
          if (isChain(up)) nextToChain = true
          if (
            besides(up, child, keys).some((one) =>
              expressionHolds(one, keys, isChain),
            )
          )
            nextToChain = true
        }
        const report = (message: string) => {
          context.report({
            node,
            message: `${message} Se parte en pasos con nombre, o lo decide una función con \`if\` y \`return\` temprano, y esta regla no se salta con un comentario. ${NULLISH}.`,
          })
        }
        if (nextToChain)
          report('Un `??` no va junto a un `?.` en la misma expresión.')
        else if (chained) report('Dos `??` no se encadenan.')
      },
    }
  },
}

// Whether a type is a boolean, or a union of booleans.
function isBoolean(type: ts.Type): boolean {
  if (type.isUnion()) return type.types.every(isBoolean)
  return (type.flags & ts.TypeFlags.BooleanLike) !== 0
}

// Whether an `&&` decides what the JSX paints: it sits between the braces of
// the JSX, or its right side is an element, as in a `map` or a `return`.
function paints(logical: Syntax): boolean {
  if (logical.right?.type === 'JSXElement') return true
  if (logical.right?.type === 'JSXFragment') return true
  return (
    logical.parent?.type === 'JSXExpressionContainer' &&
    logical.parent.parent?.type !== 'JSXAttribute'
  )
}

// An `&&` that decides what the JSX paints needs a boolean on its left: a
// number or a text would paint `0` or an empty string. It needs the types,
// so it does nothing where the lint has none.
const jsxAndNeedsBoolean: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const services = context.sourceCode.parserServices as
      | {
          program?: ts.Program | null
          esTreeNodeToTSNodeMap?: { get(node: unknown): ts.Node }
        }
      | undefined
    const program = services?.program
    const map = services?.esTreeNodeToTSNodeMap
    if (!program || !map) return {}
    const checker = program.getTypeChecker()
    return {
      LogicalExpression(node: Rule.Node) {
        const logical = node as unknown as Syntax
        if (logical.operator !== '&&') return
        if (!paints(logical)) return
        if (logical.left === undefined) return
        if (isBoolean(checker.getTypeAtLocation(map.get(logical.left)))) return
        context.report({
          node,
          message: `El lado izquierdo de un \`&&\` que pinta es un booleano: un número o un texto pintarían \`0\` o una cadena vacía. Se compara, como \`items.length > 0\`, o se le da nombre. ${TERNARIES}.`,
        })
      },
    }
  },
}

const ORGANIZATION = `${GUIDE}/file-organization/index.md`

// The `__tests__/` folder a path is in, as a path, or null.
function testsFolderOf(path: string): string | null {
  const at = path.lastIndexOf('/__tests__/')
  if (at === -1) return path.startsWith('__tests__/') ? '__tests__' : null
  return path.slice(0, at + '/__tests__'.length)
}

// What a test of `app/` may import besides its own folder and the shared
// code: the page of its folder, the layout it tests, or the route it asks.
const OWN_PAGE = /^(.+)\/(page|layout|route)(\.[cm]?[jt]sx?)?$/

// The folders of `app/` whose route may have tests: the exception of the
// web's testing guide, for what no page shows. A route is added only by a
// ticket «Entorno:» that justifies it, with its path relative to the web's
// root and no trailing slash.
const ROUTES_WITH_TESTS = [
  'app/se-busca/[wanted]/tarjeta',
  'app/se-busca/[wanted]/regenerar',
  // The errors of the browser on their way to Sentry: the SDK calls it, and no
  // page shows what reaches Sentry (#200).
  'app/errores',
]

const ROUTE_TESTS = `${GUIDE}/patterns/test-route.md, «Cuándo, y cuándo no»`

function hasRoute(folder: string): boolean {
  return ['route.ts', 'route.tsx'].some((name) =>
    existsSync(join(ROOT, folder, name)),
  )
}

const pageRendersOnlyItsPage: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const file = context.filename
    const folder = testsFolderOf(fromRoot(file))
    const routeFolder = folder?.replace(/\/__tests__$/, '') ?? null
    const unlisted =
      routeFolder !== null && !ROUTES_WITH_TESTS.includes(routeFolder)
    const notListed = (
      node: Extract<Rule.ReportDescriptor, { node: unknown }>['node'],
    ) => {
      context.report({
        node,
        message: `Las pruebas de ruta son la excepción: la carpeta de \`${routeFolder ?? ''}\` no está en la lista de rutas que pueden llevarlas. La lista se amplía con un ticket «Entorno:». ${ROUTE_TESTS}.`,
      })
    }
    return {
      Program(node) {
        if (unlisted && routeFolder.startsWith('app/') && hasRoute(routeFolder))
          notListed(node)
      },
      ...onImport((node, source) => {
        const target = targetOf(file, source)
        const message = (what: string) => {
          context.report({
            node,
            message: `La prueba de una página pinta solo la página de su carpeta, \`../page\`, y la de una ruta pide solo la suya, \`../route\`: no importa ${what}. ${ORGANIZATION}, «Cada prueba pinta la página de su carpeta».`,
          })
        }
        if (isPackage(target, /^ui(\/.*)?$/)) {
          message(`el componente \`${source}\``)
          return
        }
        if (!('path' in target)) return
        if (/^src\/features\//.test(target.path)) {
          message(`\`${source}\`, tampoco por el índice de un recorrido`)
          return
        }
        if (
          target.path.startsWith('src/shared/') &&
          existsSync(join(ROOT, `${target.path}.tsx`))
        ) {
          message(`el componente \`${source}\``)
          return
        }
        if (!target.path.startsWith('app/')) return
        const outside = testsFolderOf(target.path) === null
        const own =
          OWN_PAGE.exec(target.path)?.[1] ===
          folder?.replace(/\/__tests__$/, '')
        if (outside && !own)
          message(`\`${source}\`, que no es la página de su carpeta`)
        if (
          unlisted &&
          /\/route$/.test(target.path.replace(/\.[cm]?[jt]sx?$/, '')) &&
          own
        )
          notListed(node)
      }),
    }
  },
}

const testsStandAlone: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const file = context.filename
    const folder = testsFolderOf(fromRoot(file))
    return onImport((node, source) => {
      const target = targetOf(file, source)
      if (!('path' in target) || folder === null) return
      const other = testsFolderOf(target.path)
      if (other !== null && other !== folder)
        context.report({
          node,
          message: `Cada carpeta de pruebas se basta sola: no importa \`${source}\`, que es de otro \`__tests__/\`. Lo común va a \`src/testing/\`. ${ORGANIZATION}, «Cada carpeta de pruebas se basta sola».`,
        })
    })
  },
}

const COMPONENTS =
  'docs/agents/web.md, «Una función dentro de un componente no devuelve JSX»'

// The part of a node that the rule below reads, which the types of ESLint do
// not give for JSX.
interface Tree {
  type: string
  [key: string]: unknown
}

// Whether an expression is, or may be, JSX: an element, a fragment or a
// choice between things one of which is.
function isJsx(node: Tree | null | undefined): boolean {
  if (!node) return false
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return true
  if (node.type === 'ConditionalExpression')
    return isJsx(node.consequent as Tree) || isJsx(node.alternate as Tree)
  if (node.type === 'LogicalExpression')
    return isJsx(node.left as Tree) || isJsx(node.right as Tree)
  return false
}

const noJsxFunctionInComponent: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    // One entry per function being read: whether it returns JSX.
    const functions: { returnsJsx: boolean }[] = []
    const enter = (node: Rule.Node) => {
      const arrow = node as unknown as Tree
      functions.push({
        returnsJsx:
          arrow.type === 'ArrowFunctionExpression' && isJsx(arrow.body as Tree),
      })
    }
    // A function declared with a name, as `const x = () => …` or
    // `function x() {…}`: not one given to a call or to an attribute.
    const nameOf = (node: Rule.Node) => {
      const parent = node.parent as unknown as Tree
      if (parent.type === 'VariableDeclarator') {
        const id = parent.id as Tree
        if (id.type === 'Identifier') return id.name as string
      }
      if (node.type === 'FunctionDeclaration') {
        const id = (node as unknown as Tree).id as Tree | null
        if (id) return id.name as string
      }
      return null
    }
    const leave = (node: Rule.Node) => {
      const own = functions.pop()
      const name = nameOf(node)
      if (own?.returnsJsx && name !== null && functions.length > 0)
        context.report({
          node,
          message: `\`${name}\` devuelve JSX dentro de un componente: es un componente sin nombre ni fichero. Lo que pinta un trozo de la vista es un componente con nombre, en su fichero, que recibe por propiedades lo que tomaba del cierre. ${COMPONENTS}.`,
        })
    }
    return {
      FunctionDeclaration: enter,
      FunctionExpression: enter,
      ArrowFunctionExpression: enter,
      'FunctionDeclaration:exit': leave,
      'FunctionExpression:exit': leave,
      'ArrowFunctionExpression:exit': leave,
      ReturnStatement(node) {
        const own = functions[functions.length - 1]
        if (own && isJsx(node.argument as Tree | null)) own.returnsJsx = true
      },
    }
  },
}

const journeyRootOnlyFolders: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const path = fromRoot(context.filename)
    const match = /^src\/features\/[^/]+\/([^/]+)$/.exec(path)
    const name = match?.[1]
    if (name === undefined || /^(index|public)\.ts$/.test(name)) return {}
    return {
      Program(node) {
        context.report({
          node,
          message: `En la raíz de un recorrido solo hay carpetas, \`index.ts\` y \`public.ts\`: \`${name}\` va en la carpeta de su pantalla, que se llama como ella, o en la de su papel. ${FOLDERS}.`,
        })
      },
    }
  },
}

const screenDeclaresOnlyItsComponent: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const path = fromRoot(context.filename)
    const file = /^src\/features\/.+\/([^/]+)Screen\.tsx$/.exec(path)
    if (!file) return {}
    const own = `${file[1] ?? ''}Screen`
    return {
      Program(program) {
        for (const statement of program.body) {
          const declaration = (statement.type === 'ExportNamedDeclaration' &&
          statement.declaration
            ? statement.declaration
            : statement) as unknown as Tree
          const names: { name: string; node: Rule.Node }[] = []
          if (
            declaration.type === 'FunctionDeclaration' ||
            declaration.type === 'ClassDeclaration'
          ) {
            const id = declaration.id as Tree | null
            if (id)
              names.push({
                name: id.name as string,
                node: declaration as unknown as Rule.Node,
              })
          }
          if (declaration.type === 'VariableDeclaration')
            for (const declarator of declaration.declarations as Tree[]) {
              const id = declarator.id as Tree
              const init = declarator.init as Tree | null
              if (
                id.type === 'Identifier' &&
                (init?.type === 'ArrowFunctionExpression' ||
                  init?.type === 'FunctionExpression')
              )
                names.push({
                  name: id.name as string,
                  node: declarator as unknown as Rule.Node,
                })
            }
          for (const { name, node } of names)
            if (name !== own)
              context.report({
                node,
                message: `Un fichero \`*Screen.tsx\` declara su componente y nada más: \`${name}\` convierte el dato en lo que se enseña, y eso es una función pura del modelo, o un componente de su carpeta. ${SCREENS}.`,
              })
        }
      },
    }
  },
}

const COMPARISONS = new Set(['==', '===', '!=', '!==', '<', '<=', '>', '>='])

// Whether a node decides: a comparison, a negation, `&&`, `||` or `??`.
function decides(node: Syntax): boolean {
  if (node.type === 'LogicalExpression') return true
  if (node.type === 'UnaryExpression') return node.operator === '!'
  return (
    node.type === 'BinaryExpression' && COMPARISONS.has(node.operator ?? '')
  )
}

const isFunctionExpression = (node: Syntax) =>
  node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression'

// Whether a node of a property decides, at any depth. A function given to be
// called later is not looked into: the one that is the value of the property,
// or of a property of an object literal inside it. Any other is: one called at
// once, or given to a call, as in a `map`.
function holdsDecision(node: Syntax, keys: SourceCode.VisitorKeys): boolean {
  if (decides(node)) return true
  if (OWN_EXPRESSION.has(node.type) && !isFunctionExpression(node)) return false
  return childrenOf(node, keys).some((child) => {
    const calledLater =
      node.type === 'Property' &&
      child === node.value &&
      isFunctionExpression(child)
    return !calledLater && holdsDecision(child, keys)
  })
}

// A screen has no logic of its own: a decision written in a property, at any
// depth of its expression, is a function of the model, with a name. A name, a
// member access, a call, a literal and a function given to be called later
// pass. There is no way out with a comment, as in `readable-nullish`.
const screenPropertyDoesNotDecide: Rule.RuleModule = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const path = fromRoot(context.filename)
    if (!/^src\/features\/.+\/[^/]*Screen\.tsx$/.test(path)) return {}
    const keys = context.sourceCode.visitorKeys
    return {
      JSXAttribute(attribute: Rule.Node) {
        const value = (attribute as unknown as Tree).value as Tree | null
        if (value?.type !== 'JSXExpressionContainer') return
        const written = value.expression as Syntax
        if (isFunctionExpression(written)) return
        if (holdsDecision(written, keys))
          context.report({
            node: attribute,
            message: `Una pantalla no tiene lógica propia: una comparación, una negación, un \`&&\`, un \`||\` o un \`??\` en una propiedad, también dentro de una llamada, un array, un objeto o la función que recibe un \`map\`, es una decisión, y la toma una función pura del modelo, con nombre, que la pantalla solo llama. Esta regla no se salta con un comentario. ${NO_LOGIC}, «Tener lógica propia».`,
          })
      },
    }
  },
}

export const backline = {
  rules: {
    layers,
    'presentation-only': presentationOnly,
    vocabulary,
    'flat-tests': flatTests,
    'text-does-not-locate': textDoesNotLocate,
    'perceived-state': perceivedState,
    waits,
    'network-with-msw': networkWithMsw,
    'framework-mocks-only': frameworkMocksOnly,
    'written-values': writtenValues,
    'no-debug': noDebug,
    'named-elements': namedElements,
    'interaction-in-helpers': interactionInHelpers,
    'named-network-variants': namedNetworkVariants,
    'helpers-do-not-chain': helpersDoNotChain,
    'page-renders-only-its-page': pageRendersOnlyItsPage,
    'tests-stand-alone': testsStandAlone,
    'no-class-libraries': noClassLibraries,
    'class-name-is-styles': classNameIsStyles,
    'no-nested-ternary': noNestedTernary,
    'readable-ternaries': readableTernaries,
    'readable-nullish': readableNullish,
    'jsx-and-needs-boolean': jsxAndNeedsBoolean,
    'no-jsx-function-in-component': noJsxFunctionInComponent,
    'journey-root-only-folders': journeyRootOnlyFolders,
    'screen-declares-only-its-component': screenDeclaresOnlyItsComponent,
    'screen-property-does-not-decide': screenPropertyDoesNotDecide,
  },
}
