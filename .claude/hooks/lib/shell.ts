// Splits a shell command line into its simple commands, each one a list of
// words. It follows quoting, command substitution and here-documents closely
// enough to tell a command that runs from text that is only quoted.

export type Command = string[]

// A command and the ones before it whose effect on the shell reaches it, such
// as a `cd`: not those of a subshell it is not in, of a pipe, of a background
// job or on the right of `||`. The left of `||` counts for what follows the
// whole `||` list, but not for the commands on its right, which run only when
// the left failed.
export interface Step {
  words: Command
  // Each word as the shell matches it against file names: its quoted or
  // escaped `*`, `?`, `[` and `\` carry a `\` in front, and the bare ones are
  // wildcards.
  patterns: string[]
  earlier: Command[]
}

interface HereDocument {
  delimiter: string
  stripTabs: boolean
}

type Closing = ')' | '`' | null

const SEPARATORS = ['&&', '||', ';', '&', '|', ')']
// The separators after which the shell keeps what a command did to it.
const KEEPING = ['&&', ';', '\n']

function quoted(text: string): string {
  return text.replace(/[*?[\\]/g, '\\$&')
}

export function parseCommands(source: string): Step[] {
  const steps: Step[] = []
  let i = 0
  const at = (index: number): string => source.charAt(index)

  function skipHereDocuments(pending: HereDocument[]): void {
    for (const { delimiter, stripTabs } of pending.splice(0)) {
      while (i < source.length) {
        let end = source.indexOf('\n', i)
        if (end === -1) end = source.length
        const line = source.slice(i, end)
        i = Math.min(end + 1, source.length)
        if ((stripTabs ? line.replace(/^\t+/, '') : line) === delimiter) break
      }
    }
  }

  function readHereDocumentStart(): HereDocument {
    i += 2
    const stripTabs = at(i) === '-'
    if (stripTabs) i++
    while (at(i) === ' ' || at(i) === '\t') i++
    let delimiter = ''
    while (i < source.length && !/[\s;&|()<>]/.test(at(i))) {
      if (!`'"\\`.includes(at(i))) delimiter += at(i)
      i++
    }
    return { delimiter, stripTabs }
  }

  // The `&` of `2>&1`, `>&2` or `&>`: part of a redirection, not a background job.
  function isRedirectionAmpersand(index: number): boolean {
    if (at(index) !== '&' || at(index + 1) === '&') return false
    return at(index + 1) === '>' || '<>'.includes(at(index - 1) || ' ')
  }

  function parseList(closing: Closing, inherited: Command[]): void {
    const earlier = [...inherited]
    let conditional = false
    // The commands on the left of a `||` not yet followed by `&&`, `;` or a line.
    const deferred: Command[] = []
    let words: Command = []
    let patterns: string[] = []
    let word: string | null = null
    let pattern = ''
    const hereDocuments: HereDocument[] = []
    const endWord = (): void => {
      if (word !== null) {
        words.push(word)
        patterns.push(pattern)
      }
      word = null
      pattern = ''
    }
    const endCommand = (separator: string): void => {
      endWord()
      if (words.length > 0) {
        steps.push({ words, patterns, earlier: [...earlier] })
        if (separator === '||') {
          if (!conditional) deferred.push(words)
        } else {
          earlier.push(...deferred.splice(0))
          if (!conditional && KEEPING.includes(separator)) earlier.push(words)
        }
      }
      // A line broken after `||` or a pipe goes on with the same command.
      if (words.length > 0 || separator !== '\n')
        conditional = separator === '||' || separator === '|'
      words = []
      patterns = []
    }
    const nested = (end: Closing): void => parseList(end, earlier)
    // Quoted or escaped text, which is never a wildcard.
    const add = (text: string): void => {
      word = (word ?? '') + text
      pattern += quoted(text)
    }
    const addBare = (char: string): void => {
      word = (word ?? '') + char
      pattern += char
    }

    while (i < source.length) {
      const char = at(i)
      if (char === closing) {
        i++
        break
      }
      if (char === '\\') {
        if (at(i + 1) !== '\n') add(at(i + 1))
        i += 2
      } else if (char === "'") {
        let end = source.indexOf("'", i + 1)
        if (end === -1) end = source.length
        add(source.slice(i + 1, end))
        i = end + 1
      } else if (char === '"') {
        i++
        add('')
        while (i < source.length && at(i) !== '"') {
          if (at(i) === '\\') {
            add(at(i + 1))
            i += 2
          } else if (at(i) === '$' && at(i + 1) === '(') {
            i += 2
            nested(')')
          } else if (at(i) === '`' && closing !== '`') {
            i++
            nested('`')
          } else {
            add(at(i))
            i++
          }
        }
        i++
      } else if (char === '$' && at(i + 1) === '(') {
        i += 2
        nested(')')
        add('')
      } else if (char === '`') {
        i++
        nested('`')
        add('')
      } else if (char === '<' && source.startsWith('<<<', i)) {
        add('<<<')
        i += 3
      } else if (char === '<' && at(i + 1) === '<') {
        hereDocuments.push(readHereDocumentStart())
      } else if (char === '#' && word === null) {
        while (i < source.length && at(i) !== '\n') i++
      } else if (char === '\n') {
        i++
        endCommand('\n')
        skipHereDocuments(hereDocuments)
      } else if (char === ' ' || char === '\t') {
        endWord()
        i++
      } else if (char === '(') {
        i++
        endCommand('(')
        nested(')')
      } else if (isRedirectionAmpersand(i)) {
        add(char)
        i++
      } else {
        const separator = SEPARATORS.find((text) => source.startsWith(text, i))
        if (separator) {
          endCommand(separator)
          i += separator.length
        } else {
          addBare(char)
          i++
        }
      }
    }
    endCommand(';')
  }

  parseList(null, [])
  return steps
}
