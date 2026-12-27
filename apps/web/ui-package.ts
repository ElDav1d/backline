// The checks that keep the UI package to what the screens use: a component
// reaches it when a second journey uses it, with only the states the screens
// use. docs/agents/web/ui-package.md, «Lo que vigila la CI en el paquete de
// componentes UI». `check-ui-package.ts` runs them after the web's tests.

import { readFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import ts from 'typescript'

// What a component is rendered with, by a test or by a story. A string, a
// number or a yes or no is kept as it is; anything else, such as a function or
// an element, only for being there, as `true`. A prop that is missing, or
// `undefined` or `null`, is not kept.
export type Props = Record<string, string | number | boolean>

export interface Render {
  component: string
  props: Props
}

export interface Component {
  // The name it is declared with, which its stories file takes.
  name: string
  // Each way a journey imports it: the specifier and the exported name.
  imports: { specifier: string; name: string }[]
  // The props whose type is a closed set of values, like a variant or a yes
  // or no. The others, like a text, tell a state only by being there or not.
  closed: string[]
  // Every prop it accepts.
  props: string[]
}

export interface Import {
  journey: string
  specifier: string
  // `*` when the whole module is imported.
  name: string
}

// The entries of the package that are modules, by the specifier a journey
// imports them with. The rest, like `tokens.css`, are not components.
export function entriesOf(
  packageFolder: string,
): { specifier: string; file: string }[] {
  const { name, exports = {} } = JSON.parse(
    readFileSync(join(packageFolder, 'package.json'), 'utf8'),
  ) as { name: string; exports?: Record<string, string> }
  return Object.entries(exports)
    .filter(([, file]) => /\.tsx?$/.test(file))
    .map(([key, file]) => ({
      specifier: key === '.' ? name : `${name}${key.slice(1)}`,
      file: join(packageFolder, file),
    }))
}

export function propsOf(props: Record<string, unknown>): Props {
  return Object.fromEntries(
    Object.entries(props).flatMap(([key, value]) => {
      if (value === undefined || value === null) return []
      if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      )
        return [[key, value]]
      return [[key, true]]
    }),
  )
}

function isClosed(type: ts.Type): boolean {
  if (type.isUnion()) return type.types.every(isClosed)
  const literal =
    ts.TypeFlags.StringLiteral |
    ts.TypeFlags.NumberLiteral |
    ts.TypeFlags.BooleanLiteral |
    ts.TypeFlags.EnumLiteral |
    ts.TypeFlags.Undefined |
    ts.TypeFlags.Null
  return (type.flags & literal) !== 0
}

// The components the package exports: every function whose name starts with
// a capital letter, with the types of its props.
export function readComponents(packageFolder: string): Component[] {
  const entries = entriesOf(packageFolder)
  const program = ts.createProgram(
    entries.map(({ file }) => file),
    {
      target: ts.ScriptTarget.ES2024,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      strict: true,
      allowImportingTsExtensions: true,
      noEmit: true,
      skipLibCheck: true,
    },
  )
  const checker = program.getTypeChecker()
  // By where it is declared: two entries may export the same component.
  const components = new Map<ts.Declaration, Component>()
  for (const { specifier, file } of entries) {
    const source = program.getSourceFile(file)
    const module = source && checker.getSymbolAtLocation(source)
    for (const exported of module ? checker.getExportsOfModule(module) : []) {
      if (!/^[A-Z]/.test(exported.name)) continue
      const symbol =
        exported.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(exported)
          : exported
      const declaration = symbol.declarations?.[0]
      const signature = checker.getTypeOfSymbol(symbol).getCallSignatures()[0]
      if (!declaration || !signature) continue
      const known = components.get(declaration)
      if (known) {
        known.imports.push({ specifier, name: exported.name })
        continue
      }
      const parameter = signature.getParameters()[0]
      const props = parameter && checker.getTypeOfSymbol(parameter)
      const types = new Map<string, ts.Type[]>()
      for (const member of props?.isUnion()
        ? props.types
        : props
          ? [props]
          : [])
        for (const prop of member.getProperties())
          types.set(prop.name, [
            ...(types.get(prop.name) ?? []),
            checker.getTypeOfSymbol(prop),
          ])
      components.set(declaration, {
        name: symbol.name,
        imports: [{ specifier, name: exported.name }],
        props: [...types.keys()],
        closed: [...types]
          .filter(([, each]) => each.every(isClosed))
          .map(([name]) => name),
      })
    }
  }
  return [...components.values()]
}

// The fourth check: a component of the package that accepts `className` or
// `style`. A variant is asked for by a prop, not by styling from outside.
export function acceptingStyling(
  components: Component[],
): { component: string; props: string[] }[] {
  return components.flatMap(({ name, props }) => {
    const styling = props.filter((prop) => /^(className|style)$/.test(prop))
    return styling.length > 0 ? [{ component: name, props: styling }] : []
  })
}

// What a file of a journey imports or exports from another module.
export function importsOf(journey: string, code: string): Import[] {
  const source = ts.createSourceFile('file.tsx', code, ts.ScriptTarget.Latest)
  return source.statements.flatMap((statement): Import[] => {
    const specifier =
      (ts.isImportDeclaration(statement) ||
        ts.isExportDeclaration(statement)) &&
      statement.moduleSpecifier &&
      ts.isStringLiteral(statement.moduleSpecifier)
        ? statement.moduleSpecifier.text
        : null
    if (specifier === null) return []
    const from = (name: string) => ({ journey, specifier, name })
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause
      const bindings = clause?.namedBindings
      return [
        ...(clause?.name ? [from('default')] : []),
        ...(bindings && ts.isNamespaceImport(bindings) ? [from('*')] : []),
        ...(bindings && ts.isNamedImports(bindings)
          ? bindings.elements.map((element) =>
              from((element.propertyName ?? element.name).text),
            )
          : []),
      ]
    }
    if (ts.isExportDeclaration(statement)) {
      const clause = statement.exportClause
      if (!clause || !ts.isNamedExports(clause)) return [from('*')]
      return clause.elements.map((element) =>
        from((element.propertyName ?? element.name).text),
      )
    }
    return []
  })
}

// What a file of the package imports from another file of the package that is
// an entry, as the entry's specifier: a component that another component
// draws is used, as if it were a journey called `ui`.
export function importsInsidePackage(
  file: string,
  code: string,
  entries: { specifier: string; file: string }[],
): Import[] {
  return importsOf('ui', code).flatMap((imported) => {
    if (!imported.specifier.startsWith('.')) return []
    const target = join(dirname(file), imported.specifier)
    const entry = entries.find(
      ({ file: entryFile }) =>
        entryFile.replace(/\.tsx?$/, '') === target.replace(/\.tsx?$/, ''),
    )
    if (!entry) return []
    return [{ ...imported, specifier: entry.specifier }]
  })
}

// The components with this name are allowed in the `ui/` of two journeys,
// until the sheet of the contract photo that the ticket #364 asks for lets
// `ButtonLink` rise to the package.
export const REPEATED_ALLOWED = ['ButtonLink']

// The components a file exports: the functions with a capital letter.
function componentsOf(code: string): string[] {
  const source = ts.createSourceFile('file.tsx', code, ts.ScriptTarget.Latest)
  return source.statements.flatMap((statement) => {
    const exported =
      ts.canHaveModifiers(statement) &&
      ts
        .getModifiers(statement)
        ?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    if (!exported) return []
    if (ts.isFunctionDeclaration(statement) && statement.name)
      return /^[A-Z]/.test(statement.name.text) ? [statement.name.text] : []
    if (ts.isVariableStatement(statement))
      return statement.declarationList.declarations.flatMap((declaration) =>
        ts.isIdentifier(declaration.name) &&
        /^[A-Z]/.test(declaration.name.text)
          ? [declaration.name.text]
          : [],
      )
    return []
  })
}

// The fifth check: a component with the same name in the `ui/` of two
// journeys. It is the sign that a second screen already uses it, and that its
// turn has come to rise to the package.
export function repeatedInTwoJourneys(
  files: { journey: string; code: string }[],
): { component: string; journeys: string[] }[] {
  const journeysOf = new Map<string, Set<string>>()
  for (const { journey, code } of files)
    for (const component of componentsOf(code))
      journeysOf.set(
        component,
        (journeysOf.get(component) ?? new Set<string>()).add(journey),
      )
  return [...journeysOf]
    .filter(
      ([component, journeys]) =>
        journeys.size > 1 && !REPEATED_ALLOWED.includes(component),
    )
    .map(([component, journeys]) => ({
      component,
      journeys: [...journeys].sort(),
    }))
    .sort((one, other) => one.component.localeCompare(other.component))
}

// The first check: a component the package exports that fewer than two
// journeys import. A component of the package that draws it is enough.
export function inFewerThanTwoJourneys(
  components: Component[],
  imports: Import[],
): { component: string; journeys: string[] }[] {
  return components.flatMap(({ name, imports: ways }) => {
    const journeys = [
      ...new Set(
        imports
          .filter((imported) =>
            ways.some(
              (way) =>
                way.specifier === imported.specifier &&
                (imported.name === '*' || imported.name === way.name),
            ),
          )
          .map(({ journey }) => journey),
      ),
    ].sort()
    // A component that another component of the package draws is used.
    if (journeys.includes('ui')) return []
    return journeys.length < 2 ? [{ component: name, journeys }] : []
  })
}

interface Location {
  start: { line?: number }
}

// The part of Istanbul's `coverage-final.json` that the check reads.
export type Coverage = Record<
  string,
  {
    path: string
    branchMap: Record<string, { loc: Location; locations: Location[] }>
    b: Record<string, number[]>
    fnMap: Record<string, { name: string; loc: Location }>
    f: Record<string, number>
  }
>

// The second check: a branch of the package's code, or a function, such as a
// component, that no test of the web runs. Each one, as `file:line`, from
// the root given.
export function notRun(coverage: Coverage, root: string): string[] {
  return Object.values(coverage).flatMap(({ path, branchMap, b, fnMap, f }) => [
    ...Object.entries(b).flatMap(([id, counts]) =>
      counts.flatMap((count, index) => {
        if (count > 0) return []
        const branch = branchMap[id]
        const line =
          branch?.locations[index]?.start.line ?? branch?.loc.start.line
        return [`${relative(root, path)}:${String(line)}, una rama`]
      }),
    ),
    ...Object.entries(f).flatMap(([id, count]) => {
      const fn = fnMap[id]
      if (count > 0 || !fn) return []
      return [
        `${relative(root, path)}:${String(fn.loc.start.line)}, ${fn.name}`,
      ]
    }),
  ])
}

export interface Story {
  component: string
  name: string
  args: Props
}

function unwrap(node: ts.Expression): ts.Expression {
  if (
    ts.isSatisfiesExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isParenthesizedExpression(node)
  )
    return unwrap(node.expression)
  return node
}

// What a literal says about a prop: a string, a number or a yes or no is kept;
// anything else, only for being there. `null` and `undefined` are not.
function literalOf(node: ts.Expression): unknown {
  const value = unwrap(node)
  if (ts.isStringLiteralLike(value)) return value.text
  if (ts.isNumericLiteral(value)) return Number(value.text)
  if (value.kind === ts.SyntaxKind.TrueKeyword) return true
  if (value.kind === ts.SyntaxKind.FalseKeyword) return false
  if (
    value.kind === ts.SyntaxKind.NullKeyword ||
    value.getText() === 'undefined'
  )
    return undefined
  return true
}

function objectOf(node: ts.Expression | undefined) {
  const object = node && unwrap(node)
  return object && ts.isObjectLiteralExpression(object) ? object : null
}

function propertyOf(
  object: ts.ObjectLiteralExpression | null,
  name: string,
): ts.ObjectLiteralElementLike | undefined {
  return object?.properties.find(
    (property) => property.name?.getText() === name,
  )
}

function argsOf(
  annotations: ts.Expression | undefined,
): Record<string, unknown> {
  const args = propertyOf(objectOf(annotations), 'args')
  const value =
    args && ts.isPropertyAssignment(args) ? objectOf(args.initializer) : null
  if (!value) return {}
  const props: Record<string, unknown> = {}
  for (const property of value.properties) {
    const key = property.name?.getText().replace(/^['"]|['"]$/g, '')
    if (!key) continue
    props[key] = ts.isPropertyAssignment(property)
      ? literalOf(property.initializer)
      : true
  }
  return props
}

// The root element of a story's `render`, if it returns one.
function rootOf(
  annotations: ts.Expression | undefined,
): ts.JsxElement | ts.JsxSelfClosingElement | null {
  const render = propertyOf(objectOf(annotations), 'render')
  let body: ts.Node | undefined =
    render && ts.isPropertyAssignment(render)
      ? unwrap(render.initializer)
      : render && ts.isMethodDeclaration(render)
        ? render
        : undefined
  if (body && (ts.isArrowFunction(body) || ts.isMethodDeclaration(body)))
    body = !body.body
      ? undefined
      : ts.isBlock(body.body)
        ? body.body.statements.find(ts.isReturnStatement)?.expression
        : body.body
  while (body && ts.isParenthesizedExpression(body)) body = body.expression
  return body && (ts.isJsxElement(body) || ts.isJsxSelfClosingElement(body))
    ? body
    : null
}

// What the root element of a `render` is given: its attributes, and its
// children, if it has any.
function attributesOf(
  root: ts.JsxElement | ts.JsxSelfClosingElement,
  args: Record<string, unknown>,
): Props {
  const opening = ts.isJsxElement(root) ? root.openingElement : root
  const props: Record<string, unknown> = {}
  for (const attribute of opening.attributes.properties) {
    if (ts.isJsxSpreadAttribute(attribute)) {
      Object.assign(props, args)
      continue
    }
    if (!ts.isJsxAttribute(attribute)) continue
    const { initializer } = attribute
    props[attribute.name.getText()] = !initializer
      ? true
      : ts.isStringLiteral(initializer)
        ? initializer.text
        : ts.isJsxExpression(initializer) && initializer.expression
          ? literalOf(initializer.expression)
          : undefined
  }
  if (
    ts.isJsxElement(root) &&
    root.children.some(
      (child) => !ts.isJsxText(child) || child.text.trim() !== '',
    )
  )
    props['children'] = true
  return propsOf(props)
}

// The stories of a file, with the args each one renders its component with.
// The component of a story is that of the root element of its `render`, if it
// has one; else the `component` of the file's metadata; else the name of the
// file, `X.stories.tsx`. A story with a `render` is compared with the
// attributes of that element; any other, with the args of its file and its own
// on top.
export function readStories(file: string, code: string): Story[] {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  const declared = new Map<string, ts.Expression | undefined>()
  const exported: string[] = []
  let meta: ts.Expression | undefined
  for (const statement of source.statements) {
    if (ts.isVariableStatement(statement)) {
      const isExported = statement.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
      )
      for (const declaration of statement.declarationList.declarations) {
        const name = declaration.name.getText()
        declared.set(name, declaration.initializer)
        if (isExported) exported.push(name)
      }
    }
    if (ts.isExportAssignment(statement)) {
      const expression = unwrap(statement.expression)
      meta = ts.isIdentifier(expression)
        ? declared.get(expression.text)
        : expression
    }
  }
  const declaredComponent = propertyOf(objectOf(meta), 'component')
  const component =
    declaredComponent && ts.isPropertyAssignment(declaredComponent)
      ? declaredComponent.initializer.getText()
      : declaredComponent
        ? declaredComponent.name?.getText()
        : undefined
  const shared = argsOf(meta)
  return exported.map((name) => {
    const own = declared.get(name)
    const root = rootOf(own)
    return {
      component:
        (root &&
          (ts.isJsxElement(root)
            ? root.openingElement
            : root
          ).tagName.getText()) ??
        component ??
        basename(file).split('.')[0] ??
        '',
      name,
      args: root
        ? attributesOf(root, { ...shared, ...argsOf(own) })
        : propsOf({ ...shared, ...argsOf(own) }),
    }
  })
}

const on = (value: Props[string] | undefined) =>
  value !== undefined && value !== false && value !== ''

// The third check: a story that no test of the web renders its component
// like. A render is like the story when, for every arg of the story, a closed
// prop has the same value and any other prop is there or missing in both.
export function withoutScreen(
  stories: Story[],
  components: Component[],
  renders: Render[],
): Story[] {
  return stories.filter((story) => {
    const closed =
      components.find(({ name }) => name === story.component)?.closed ?? []
    return !renders.some(
      (render) =>
        render.component === story.component &&
        Object.entries(story.args).every(([key, value]) => {
          const rendered = render.props[key]
          if (!closed.includes(key)) return on(value) === on(rendered)
          return on(value) || on(rendered) ? value === rendered : true
        }),
    )
  })
}
