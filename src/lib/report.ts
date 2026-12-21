// "Report a problem" in Settings (PRD 13.34). MAFIT has no server, so the report is an
// email the user sends from their own mail app, with the app version and device filled in.

/** Where reports go. Shown to everyone who uses the app (decided by the app owner). */
export const REPORT_EMAIL = 'althafrizkys@gmail.com'

export type ReportText = {
  subject: string
  whatHappened: string
  steps: string
  version: string
  device: string
  language: string
}

/** A mailto: link with the subject and a body to fill in. */
export function reportMailto(
  text: ReportText,
  details: { version: string; device: string; language: string },
  email: string = REPORT_EMAIL,
): string {
  const body = [
    `${text.whatHappened}:`,
    '',
    '',
    `${text.steps}:`,
    '',
    '',
    '---',
    `${text.version}: ${details.version || '-'}`,
    `${text.device}: ${details.device || '-'}`,
    `${text.language}: ${details.language}`,
  ].join('\n')
  return `mailto:${email}?subject=${encodeURIComponent(text.subject)}&body=${encodeURIComponent(body)}`
}
