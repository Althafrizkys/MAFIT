import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { SETTINGS } from './paths.ts'

type Block = { heading: MessageKey; text: MessageKey }

/** A page of headed paragraphs, one card each. */
function TextPage({ title, intro, blocks }: { title: MessageKey; intro?: MessageKey; blocks: Block[] }) {
  return (
    <Page title={t(title)} backTo={SETTINGS}>
      {intro && <p className="text-secondary">{t(intro)}</p>}
      {blocks.map(({ heading, text }) => (
        <section key={heading} className="flex flex-col gap-2">
          <h2 className="font-semibold">{t(heading)}</h2>
          <Card>
            <p className="text-sm">{t(text)}</p>
          </Card>
        </section>
      ))}
    </Page>
  )
}

/** Settings › Privacy policy (PRD 13.34): what is stored and what is sent. */
export function PrivacyPage() {
  return (
    <TextPage
      title="privacy.title"
      intro="privacy.intro"
      blocks={[
        { heading: 'privacy.storedHeading', text: 'privacy.stored' },
        { heading: 'privacy.sentHeading', text: 'privacy.sent' },
        { heading: 'privacy.accountHeading', text: 'privacy.account' },
        { heading: 'privacy.backupHeading', text: 'privacy.backup' },
        { heading: 'privacy.deleteHeading', text: 'privacy.delete' },
      ]}
    />
  )
}

/** Settings › Help & FAQ (PRD 13.34). */
export function HelpPage() {
  return (
    <TextPage
      title="help.title"
      blocks={[
        { heading: 'help.q1', text: 'help.a1' },
        { heading: 'help.q2', text: 'help.a2' },
        { heading: 'help.q3', text: 'help.a3' },
        { heading: 'help.q4', text: 'help.a4' },
        { heading: 'help.q5', text: 'help.a5' },
      ]}
    />
  )
}
