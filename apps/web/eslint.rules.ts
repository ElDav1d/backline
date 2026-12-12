// The lint rules of the web's architecture and of the glossary's vocabulary.
// Each message names the guide that explains the rule.

import { readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import type { Rule } from 'eslint'

const ROOT = import.meta.dirname
const REPOSITORY = join(ROOT, '..', '..')
const GLOSSARY = join(REPOSITORY, 'GLOSSARY.md')

const ROLES = 'docs/agents/web.md, «Los cuatro papeles de un recorrido»'
const PRESENTS = 'docs/agents/web.md, «La web solo presenta»'
const NAMES = 'GLOSSARY.md, «En el código»'

// A path relative to the web's root, with `/` on every system.
function fromRoot(file: string): string {
  return relative(ROOT, file).split(sep).join('/')
}

type Role = 'data' | 'model' | 'views' | 'screen' | 'test' | 'other'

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
  if (folder === 'data' || folder === 'model' || folder === 'views')
    return { feature, role: folder, route }
  return { feature, role: folder === null ? 'screen' : 'other', route }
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
    if (into && into.role !== 'model' && into.role !== 'views')
      return `Una vista importa solo el modelo y los componentes UI, no la pantalla ni otro papel. ${ROLES}.`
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

export const backline = {
  rules: { layers, 'presentation-only': presentationOnly, vocabulary },
}
