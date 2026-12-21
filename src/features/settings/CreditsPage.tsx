import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { BODY_MAP_LICENSE } from '../../data/bodyMap.ts'
import { t } from '../../i18n/index.ts'

const SOURCE_URL = 'https://github.com/everkinetic/data'
const LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/'
const WGER_URL = 'https://wger.de'
const WGER_LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/3.0/'
const BODY_URL = 'https://github.com/HichamELBSI/react-native-body-highlighter'
const USDA_URL = 'https://fdc.nal.usda.gov/'
const USDA_CITATION = 'U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, SR Legacy (2018).'

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold break-all text-accent-ink underline">
      {children}
    </a>
  )
}

/** Attribution for third-party material (docs/phase-5-plan.md, I7; CC BY-SA 4.0 section 3). */
export function CreditsPage() {
  return (
    <Page title={t('credits.title')} backTo="/profile/settings">
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('credits.guidesHeading')}</h2>
        <Card className="flex flex-col gap-3 text-sm">
          <p>{t('credits.guidesText')}</p>
          <dl className="flex flex-col gap-2">
            <div>
              <dt className="text-secondary">{t('credits.creator')}</dt>
              <dd className="font-semibold">Everkinetic (Greg Priday)</dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.source')}</dt>
              <dd>
                <ExternalLink href={SOURCE_URL}>{SOURCE_URL}</ExternalLink>
              </dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.license')}</dt>
              <dd>
                <ExternalLink href={LICENSE_URL}>Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)</ExternalLink>
              </dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.changes')}</dt>
              <dd>{t('credits.changesText')}</dd>
            </div>
          </dl>
          <p className="text-secondary">{t('credits.shareAlike')}</p>
          <p className="text-secondary">{t('credits.disclaimer')}</p>
        </Card>
      </section>
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('credits.wgerHeading')}</h2>
        <Card className="flex flex-col gap-3 text-sm">
          <p>{t('credits.wgerText')}</p>
          <dl className="flex flex-col gap-2">
            <div>
              <dt className="text-secondary">{t('credits.creator')}</dt>
              <dd className="font-semibold">Everkinetic (Pec Deck, Hanging Leg Raise), wger.de (Machine Shoulder Press)</dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.source')}</dt>
              <dd>
                <ExternalLink href={WGER_URL}>{WGER_URL}</ExternalLink>
              </dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.license')}</dt>
              <dd>
                <ExternalLink href={WGER_LICENSE_URL}>Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0)</ExternalLink>
              </dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.changes')}</dt>
              <dd>{t('credits.wgerChanges')}</dd>
            </div>
          </dl>
          <p className="text-secondary">{t('credits.wgerShareAlike')}</p>
          <p className="text-secondary">{t('credits.wgerDisclaimer')}</p>
        </Card>
      </section>
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('credits.bodyHeading')}</h2>
        <Card className="flex flex-col gap-3 text-sm">
          <p>{t('credits.bodyText')}</p>
          <dl className="flex flex-col gap-2">
            <div>
              <dt className="text-secondary">{t('credits.creator')}</dt>
              <dd className="font-semibold">ELABBASSI Hicham</dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.source')}</dt>
              <dd>
                <ExternalLink href={BODY_URL}>{BODY_URL}</ExternalLink>
              </dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.license')}</dt>
              <dd>MIT</dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.changes')}</dt>
              <dd>{t('credits.bodyChanges')}</dd>
            </div>
          </dl>
          <details>
            <summary className="min-h-11 content-center font-semibold text-accent-ink">{t('credits.showLicense')}</summary>
            <p lang="en" className="text-xs whitespace-pre-line text-secondary">
              {BODY_MAP_LICENSE}
            </p>
          </details>
        </Card>
      </section>
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('credits.foodsHeading')}</h2>
        <Card className="flex flex-col gap-3 text-sm">
          <p>{t('credits.foodsText')}</p>
          <dl className="flex flex-col gap-2">
            <div>
              <dt className="text-secondary">{t('credits.source')}</dt>
              <dd>
                <ExternalLink href={USDA_URL}>{USDA_CITATION}</ExternalLink>
              </dd>
            </div>
            <div>
              <dt className="text-secondary">{t('credits.license')}</dt>
              <dd>{t('credits.foodsLicense')}</dd>
            </div>
          </dl>
          <p className="text-secondary">{t('credits.foodsNote')}</p>
        </Card>
      </section>
    </Page>
  )
}
