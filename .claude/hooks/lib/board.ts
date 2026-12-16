import { spawnSync } from 'node:child_process'

// The kanban board of the tickets, a GitHub project of David's. Its ids do not
// change; `gh project view` and `gh project field-list` show them.
export const BOARD = {
  owner: 'ElDav1d',
  repository: 'backline',
  number: '1',
  id: 'PVT_kwHOAKpFjM4BvYP5',
  // The Status field, and its En curso, En revisión and Bloqueado options.
  status: 'PVTSSF_lAHOAKpFjM4BvYP5zhtYr1Q',
  inProgress: 'e326e696',
  inReview: 'fafbd7c9',
  blocked: 'b81e0385',
  issues: 'https://github.com/ElDav1d/backline/issues/',
}

// Puts the ticket's card in a column of the board, one of the options of the
// Status field. `gh project item-add` answers the id of the card, also when
// the ticket was already on the board.
export function moveCard(
  directory: string,
  ticket: string,
  column: string,
): void {
  const card = spawnSync(
    'gh',
    [
      'project',
      'item-add',
      BOARD.number,
      '--owner',
      BOARD.owner,
      '--url',
      `${BOARD.issues}${ticket}`,
      '--format',
      'json',
      '--jq',
      '.id',
    ],
    { cwd: directory, encoding: 'utf8' },
  ).stdout?.trim()
  if (!card) return
  spawnSync(
    'gh',
    [
      'project',
      'item-edit',
      '--id',
      card,
      '--project-id',
      BOARD.id,
      '--field-id',
      BOARD.status,
      '--single-select-option-id',
      column,
    ],
    { cwd: directory, stdio: 'inherit' },
  )
}
