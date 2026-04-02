import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mb-8 border border-red-500/20 shadow-2xl shadow-red-500/10">
            <AlertTriangle className="text-red-500 w-10 h-10" />
          </div>
          
          <h1 className="text-3xl font-black text-white mb-4 tracking-tight">
            Oops! Something went wrong
          </h1>
          
          <p className="text-slate-400 max-w-md mb-10 leading-relaxed">
            The application encountered an unexpected error. Don't worry, your data is likely safe.
          </p>

          <button
            onClick={this.handleReset}
            className="flex items-center gap-2.5 px-8 py-3.5 bg-slate-50 text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all active:scale-[0.98] shadow-xl"
          >
            <RotateCcw size={18} />
            Return to Safety
          </button>
          
          {process.env.NODE_ENV === "development" && (
            <div className="mt-12 p-4 bg-slate-900 border border-slate-800 rounded-xl text-left max-w-2xl overflow-auto">
              <p className="text-xs font-mono text-red-400 mb-2 font-bold uppercase tracking-widest">Error Details:</p>
              <pre className="text-[11px] font-mono text-slate-500 whitespace-pre-wrap">
                {this.state.error?.toString()}
              </pre>
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
