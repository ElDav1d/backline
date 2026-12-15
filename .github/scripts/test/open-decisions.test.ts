import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { workingCopy, write } from '../../../.claude/hooks/test/helpers.ts'
import { runScript, type ScriptResult } from './helpers.ts'

const OPEN = 'Antes de que lo use alguien que no sea David.'

function check(documents: Record<string, string>): ScriptResult {
  const root = workingCopy()
  for (const [path, content] of Object.entries(documents))
    write(root, path, content)
  return runScript('open-decisions.ts', root)
}

describe('a document that leaves something to close before outsiders', () => {
  const uncited: [description: string, document: string][] = [
    ['says «alguien que no sea David»', OPEN],
    ['says «un cartel que no sea el de David»', 'Antes de que lo use un cartel que no sea el de David.'],
    ['starts a sentence with it', 'Alguien que no sea David: fecha tope.'],
    ['is cited only in another section', `## Lista\n\nEstá en el #137.\n\n## Otra\n\n${OPEN}`],
    ['is cited only in a subsection', `## Una\n\n${OPEN}\n\n### Dentro\n\n#137`],
    ['cites only a ticket whose number starts the same', `${OPEN} #1370`],
    ['names only the question 137', `${OPEN} Pregunta 137.`],
  ]
  for (const [description, document] of uncited) {
    it(`fails when it ${description}`, () => {
      assert.equal(check({ 'docs/notes.md': document }).status, 1)
    })
  }

  const cited: [description: string, document: string][] = [
    ['the line cites the list', `${OPEN} #137`],
    ['its section cites the list before it', `## Una\n\nVan en el #137:\n\n| x | ${OPEN} |`],
    ['its section cites the list after it', `## Una\n\n${OPEN}\n\nVa en el #137.`],
    ['a comment in a block of code does not end its section', `## Una\n\n${OPEN}\n\n\`\`\`sh\n# nota\n\`\`\`\n\n#137`],
    ['it says something else', 'Mientras David sea el único que usa el producto.'],
  ]
  for (const [description, document] of cited) {
    it(`passes when ${description}`, () => {
      assert.equal(check({ 'docs/notes.md': document }).status, 0)
    })
  }

  it('says the file, the line and what to do', () => {
    const { stdout } = check({ 'docs/agents/notes.md': `Notas\n\n${OPEN}` })

    assert.match(stdout, /`docs\/agents\/notes\.md:3`/)
    assert.match(stdout, /Añade la decisión al #137 y cítalo/)
  })

  it('says every line that does not cite the list', () => {
    const { stdout } = check({
      'docs/one.md': OPEN,
      'docs/two.md': `${OPEN}\n${OPEN}`,
    })

    assert.equal(stdout.match(/::error /g)?.length, 3)
  })

  it('does not look outside docs/', () => {
    const result = check({ 'docs/notes.md': '', 'README.md': OPEN })

    assert.equal(result.status, 0)
  })
})
