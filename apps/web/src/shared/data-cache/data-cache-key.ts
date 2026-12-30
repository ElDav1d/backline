// Where the data of the screens is saved on the device. It is the default of
// the persister, written out because closing the session deletes it.
export const DATA_CACHE_KEY = 'REACT_QUERY_OFFLINE_CACHE'

// What was written in the form of a gig sheet when the person had to identify
// themselves. It is deleted when it is used, and when the session closes.
export const GIG_SHEET_DRAFT_KEY = 'gig-sheet-draft'

// Who the person said they were, in the gig sheet of each link: its name, its
// band and its role. The key ends with the link. It is deleted when the
// session closes, and when somebody identifies themselves.
export const DECLARED_IDENTITY_KEY_PREFIX = 'declared-identity:'

// Where the person was when they had to identify themselves, to go back to it.
// It is deleted when it is used, and when the session closes.
export const WHERE_TO_RETURN_KEY = 'sign-in-return'

// The address the code was sent to, kept in the tab while it is written. Each
// tab deletes its own when it is used, and when the session closes.
export const CODE_STEP_KEY = 'sign-in-code-step'

// The shape of the data saved on the device. It is raised by hand when what
// the API answers changes shape, as when each piece gained its «se busca»: a
// device then drops what it saved before, which a screen would fail to paint.
// Not on every deploy: what was saved has to be read after one. 2: the deal
// gained its final times and which of them changed. 3: the deal gained what
// its party marked of the other once the gig was played. 4: the deal
// gained its plan B and whether the lineup knows whoever rents. 5: what a
// party marked gained the text they wrote. 6: the terms of the deal lost the
// bands that pay and what each one puts in.
export const DATA_VERSION = '6'
