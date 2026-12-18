// Where the data of the screens is saved on the device. It is the default of
// the persister, written out because closing the session deletes it.
export const DATA_CACHE_KEY = 'REACT_QUERY_OFFLINE_CACHE'

// What was written in the form of a gig sheet when the person had to identify
// themselves. It is deleted when it is used, and when the session closes.
export const GIG_SHEET_DRAFT_KEY = 'gig-sheet-draft'

// Who the person said they were, in the gig sheet of each link: its name, its
// band and its role. The key ends with the link. It is deleted when the
// session closes.
export const DECLARED_IDENTITY_KEY_PREFIX = 'declared-identity:'
