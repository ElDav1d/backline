// What `import styles from './X.module.css'` gives: the classes of the module.
// Next.js declares it in `next-env.d.ts`, which `next dev` writes and git
// ignores, so a fresh clone would not have it for the type check.
/// <reference types="next" />
