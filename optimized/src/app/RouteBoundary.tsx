import { Component, Suspense, type ReactNode } from 'react'
import { CircleAlert, LoaderCircle } from 'lucide-react'

interface Props {
  title: string
  children: ReactNode
}

// The pathname key resets failures when the user leaves the affected route.
export class RouteBoundary extends Component<Props> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    const { title, children } = this.props
    if (this.state.failed) {
      return (
        <section className="panel feedback mt-6 text-center" role="alert">
          <CircleAlert className="text-rose-400" aria-hidden="true" />
          <h2>Couldn’t open {title}</h2>
          <p>Try another workspace from the sidebar or reload to fetch the latest app.</p>
          <p className="text-sm">Reloading clears session edits and experiment history.</p>
          <button className="button" onClick={() => window.location.reload()}>Reload application</button>
        </section>
      )
    }

    return (
      <Suspense fallback={
        <>
          <div className="hero"><h1>{title}</h1></div>
          <div className="panel feedback" role="status">
            <LoaderCircle className="animate-spin text-accent" aria-hidden="true" />
            Loading {title}…
          </div>
        </>
      }>
        {children}
      </Suspense>
    )
  }
}
