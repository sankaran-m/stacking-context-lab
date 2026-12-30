import { Component } from 'react'
import { useText } from '../i18n/use-text.ts'
import { forgetSaved } from '../state/saving.ts'
import { Button } from '../ui/Button/Button.tsx'
import styles from './ErrorBoundary.module.scss'

interface ErrorBoundaryProps {
  children: React.ReactNode
}

/** Shows what to do next when the app fails, in place of an empty page. */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  { hasFailed: boolean }
> {
  state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  render() {
    return this.state.hasFailed ? <ErrorScreen /> : this.props.children
  }
}

const reload = () => window.location.reload()

/** A saved scene can be what the app fails on, so there is a way to start without it. */
function startOver() {
  forgetSaved()
  reload()
}

function ErrorScreen() {
  const text = useText()
  return (
    <div className={styles.screen} role="alert">
      <h1 className={styles.title}>{text('error.title')}</h1>
      <p>{text('error.advice')}</p>
      <div className={styles.actions}>
        <Button variant="primary" onClick={reload}>
          {text('error.reload')}
        </Button>
        <Button variant="outline" onClick={startOver}>
          {text('error.startOver')}
        </Button>
      </div>
    </div>
  )
}
