import { Component, type ErrorInfo, type ReactNode } from 'react'

export interface ErrorReportingBoundaryProps {
  children: ReactNode
  onError?: (error: Error, info: ErrorInfo) => void
  title?: ReactNode
  description?: ReactNode
}

type ErrorReportingBoundaryState = { failed: boolean }

export class ErrorReportingBoundary extends Component<
  ErrorReportingBoundaryProps,
  ErrorReportingBoundaryState
> {
  state: ErrorReportingBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorReportingBoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="ob-shell-error-boundary">
        <p className="ob-shell-error-boundary__title">
          {this.props.title ?? 'Something went wrong.'}
        </p>
        <p className="ob-shell-error-boundary__text">
          {this.props.description ?? 'Reload Obiter to try again.'}
        </p>
      </div>
    )
  }
}
