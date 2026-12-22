// How long what was opened stays saved on the device to be read without
// signal: the pages, their files and the data the screens read. A gig sheet
// is opened weeks before the gig, and has to be read on the day without
// signal. Past it, what was not opened again is forgotten. The reason for the
// number is in docs/agents/offline.md, «La caducidad».
export const SAVED_FOR_SECONDS = 30 * 24 * 60 * 60
