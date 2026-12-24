import { Component } from 'react'

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error(`[${this.props.appName || 'App'}] crashed:`, error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="h-full w-full flex flex-col items-center justify-center gap-3 p-6 text-center"
          style={{ background: 'var(--win-bg, #ffffff)', color: 'var(--win-fg, #1d1d1f)' }}
        >
          <div className="text-[15px] font-semibold tracking-tight">
            {this.props.appName || 'This app'} ran into a problem
          </div>
          <p className="text-[12.5px] max-w-[280px] opacity-65">
            The rest of the desktop is fine. You can reload just this window.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="px-3.5 py-1.5 rounded-full bg-[#007aff] text-white text-[12.5px] font-medium hover:bg-[#0066d6] transition-colors cursor-pointer"
          >
            Reload window
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
