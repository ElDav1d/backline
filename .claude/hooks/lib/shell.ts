// Splits a shell command line into its simple commands, each one a list of
// words. It follows quoting, command substitution and here-documents closely
// enough to tell a command that runs from text that is only quoted.

export type Command = string[]

interface HereDocument {
  delimiter: string
  stripTabs: boolean
}

type Closing = ')' | '`' | null

const SEPARATORS = ';&|)'

export function parseCommands(source: string): Command[] {
  const commands: Command[] = []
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

  function parseList(closing: Closing): void {
    let words: Command = []
    let word: string | null = null
    const hereDocuments: HereDocument[] = []
    const endWord = (): void => {
      if (word !== null) words.push(word)
      word = null
    }
    const endCommand = (): void => {
      endWord()
      if (words.length > 0) commands.push(words)
      words = []
    }
    const add = (text: string): void => {
      word = (word ?? '') + text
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
            parseList(')')
          } else if (at(i) === '`' && closing !== '`') {
            i++
            parseList('`')
          } else {
            add(at(i))
            i++
          }
        }
        i++
      } else if (char === '$' && at(i + 1) === '(') {
        i += 2
        parseList(')')
        add('')
      } else if (char === '`') {
        i++
        parseList('`')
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
        endCommand()
        skipHereDocuments(hereDocuments)
      } else if (char === ' ' || char === '\t') {
        endWord()
        i++
      } else if (char === '(') {
        i++
        endCommand()
        parseList(')')
      } else if (SEPARATORS.includes(char)) {
        endCommand()
        i++
      } else {
        add(char)
        i++
      }
    }
    endCommand()
  }

  parseList(null)
  return commands
}
