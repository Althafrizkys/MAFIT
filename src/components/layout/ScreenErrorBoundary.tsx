import { Component } from 'react'
import type { ReactNode } from 'react'
import { t } from '../../i18n/index.ts'
import { Button } from '../ui/Button.tsx'
import { Page } from './Page.tsx'

type Props = {
  /** The current path: opening another screen clears the error. */
  resetKey: string
  children: ReactNode
}

type State = { failed: boolean; resetKey: string }

/**
 * Keeps the tab bar usable when a screen fails, for example when its file is missing
 * after an update (src/app/lazyPage.ts). Without it React would blank the whole app.
 */
export class ScreenErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, resetKey: this.props.resetKey }

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true }
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <Page title={t('screenError.title')}>
        <p role="alert" className="text-secondary">
          {t('screenError.description')}
        </p>
        <Button onClick={() => window.location.reload()} className="min-h-12">
          {t('screenError.reload')}
        </Button>
      </Page>
    )
  }
}
