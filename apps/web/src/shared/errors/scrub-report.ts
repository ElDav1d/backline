// What a report of an error keeps before it leaves for Sentry. It is built from
// a list of what may leave, not by removing what may not: a message can carry a
// name, and no filter tells a name apart. So a report says which error, where
// in the code, at which address without its secret, and in which version.

import type {
  Breadcrumb,
  ErrorEvent,
  Exception,
  StackFrame,
} from '@sentry/core'

// The link of a gig sheet travels in the path, after one of these. `nueva` is
// the screen that creates one.
const LINK_IN_PATH = /\/(hojas|gig-sheets)\/(?!nueva(?:[/?#]|$))[^/?#]+/g

// The query and the fragment go whole: the link of an email carries a token.
export function scrubUrl(url: string): string {
  const [path = ''] = url.split(/[?#]/)
  return path.replace(LINK_IN_PATH, '/$1/[link]')
}

// A file of the code keeps its path, which is what finds its source map. A
// frame of a script written in a page carries the address of the page.
function scrubFile(file: string): string {
  const [path = ''] = file.split(/[?#]/)
  return /\.[cm]?[jt]sx?$/.test(path) ? path : scrubUrl(file)
}

// Each of these keeps a value only if there is one.
function only<T extends object, K extends keyof T>(
  from: T,
  keys: readonly K[],
): Pick<T, K> {
  const kept = keys.filter((key) => from[key] !== undefined)
  return Object.fromEntries(kept.map((key) => [key, from[key]])) as Pick<T, K>
}

function scrubFrame(frame: StackFrame): StackFrame {
  const kept: StackFrame = only(frame, [
    'function',
    'lineno',
    'colno',
    'in_app',
  ])
  if (frame.filename !== undefined) kept.filename = scrubFile(frame.filename)
  if (frame.abs_path !== undefined) kept.abs_path = scrubFile(frame.abs_path)
  return kept
}

function scrubException(exception: Exception): Exception {
  const kept: Exception = only(exception, ['type'])
  if (exception.mechanism)
    kept.mechanism = only(exception.mechanism, ['type', 'handled'])
  if (exception.stacktrace?.frames)
    kept.stacktrace = { frames: exception.stacktrace.frames.map(scrubFrame) }
  return kept
}

// Where the person went and what the screen asked for. Every other breadcrumb
// carries text of the page or of the console.
const BREADCRUMBS = ['navigation', 'fetch', 'xhr']
const BREADCRUMB_URLS = ['from', 'to', 'url'] as const
const BREADCRUMB_DATA = ['method', 'status_code'] as const

function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  const data: Record<string, unknown> = breadcrumb.data ?? {}
  const urls = BREADCRUMB_URLS.flatMap((key) => {
    const url = data[key]
    return typeof url === 'string' ? [[key, scrubUrl(url)]] : []
  })
  return {
    ...only(breadcrumb, ['type', 'category', 'timestamp', 'level']),
    data: {
      ...only(data, BREADCRUMB_DATA),
      ...(Object.fromEntries(urls) as Record<string, string>),
    },
  }
}

function exceptionsOf(report: ErrorEvent): Exception[] {
  if (!report.exception?.values) return []
  return report.exception.values.map(scrubException)
}

export function scrubReport(report: ErrorEvent): ErrorEvent {
  const kept: ErrorEvent = {
    type: undefined,
    ...only(report, [
      'event_id',
      'timestamp',
      'platform',
      'level',
      'release',
      'environment',
      // Carries that Sentry must not take the address of the sender.
      'sdk',
    ]),
    exception: {
      values: exceptionsOf(report),
    },
    breadcrumbs: (report.breadcrumbs ?? [])
      .filter(({ category }) => BREADCRUMBS.includes(category ?? ''))
      .map(scrubBreadcrumb),
  }
  // The files of the report, by which Sentry finds their source maps.
  if (report.debug_meta?.images)
    kept.debug_meta = {
      images: report.debug_meta.images.map((image) =>
        image.type === 'sourcemap'
          ? { ...image, code_file: scrubFile(image.code_file) }
          : image,
      ),
    }
  const { url, method } = report.request ?? {}
  if (url !== undefined)
    kept.request = { url: scrubUrl(url), ...only({ method }, ['method']) }
  return kept
}
