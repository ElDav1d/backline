// What the public page takes from this journey. It is not in the index: through
// it, the public page would also load the data cache of the screens with a
// session, which it never uses.
export { WantedPublicScreen } from './wanted-public/WantedPublicScreen'
export { readWantedOnServer, wantedPageTag } from './data/wanted-on-server'
export { BoardScreen } from './board/BoardScreen'
export { BOARDS_TAG, readBoardOnServer } from './data/board-on-server'
export { wantedPageAddress } from './data/page-address'
export { generateWantedPage } from './data/generate'
export { boardAddress } from './model/board-address'
export { boardOf } from './model/board-page'
export { cardOf, pageOf, titleOf } from './model/wanted-page'
export { wantedIdOf } from './model/wanted-id'
export { WantedCardScreen as wantedCardImage } from './wanted-card/WantedCardScreen'
