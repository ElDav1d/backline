// Splits a shell command line into its simple commands, each one a list of
// words. It follows quoting, command substitution and here-documents closely
// enough to tell a command that runs from text that is only quoted.

const SEPARATORS = ';&|)'

export function parseCommands(source) {
  const commands = []
  let i = 0

  function skipHereDocuments(pending) {
    while (pending.length > 0) {
      const { delimiter, stripTabs } = pending.shift()
      while (i < source.length) {
        let end = source.indexOf('\n', i)
        if (end === -1) end = source.length
        const line = source.slice(i, end)
        i = Math.min(end + 1, source.length)
        if ((stripTabs ? line.replace(/^\t+/, '') : line) === delimiter) break
      }
    }
  }

  function readHereDocumentStart() {
    i += 2
    const stripTabs = source[i] === '-'
    if (stripTabs) i++
    while (source[i] === ' ' || source[i] === '\t') i++
    let delimiter = ''
    while (i < source.length && !/[\s;&|()<>]/.test(source[i])) {
      if (!`'"\\`.includes(source[i])) delimiter += source[i]
      i++
    }
    return { delimiter, stripTabs }
  }

  function parseList(closing) {
    let words = []
    let word = null
    const hereDocuments = []
    const endWord = () => {
      if (word !== null) words.push(word)
      word = null
    }
    const endCommand = () => {
      endWord()
      if (words.length > 0) commands.push(words)
      words = []
    }
    const add = (text) => {
      word = (word ?? '') + text
    }

    while (i < source.length) {
      const char = source[i]
      if (char === closing) {
        i++
        break
      }
      if (char === '\\') {
        if (source[i + 1] !== '\n') add(source[i + 1] ?? '')
        i += 2
      } else if (char === "'") {
        let end = source.indexOf("'", i + 1)
        if (end === -1) end = source.length
        add(source.slice(i + 1, end))
        i = end + 1
      } else if (char === '"') {
        i++
        add('')
        while (i < source.length && source[i] !== '"') {
          if (source[i] === '\\') {
            add(source[i + 1] ?? '')
            i += 2
          } else if (source[i] === '$' && source[i + 1] === '(') {
            i += 2
            parseList(')')
          } else if (source[i] === '`' && closing !== '`') {
            i++
            parseList('`')
          } else {
            add(source[i])
            i++
          }
        }
        i++
      } else if (char === '$' && source[i + 1] === '(') {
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
      } else if (char === '<' && source[i + 1] === '<') {
        hereDocuments.push(readHereDocumentStart())
      } else if (char === '#' && word === null) {
        while (i < source.length && source[i] !== '\n') i++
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
