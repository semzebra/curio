import { Component, type ReactNode } from 'react';
import { logError } from '../data/errors';

/** Um erro fora da prancha nunca pode deixar a criança sem voz: volta para ela. */
export class ErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    logError('tela', error);
    this.props.onError();
    this.setState({ failed: false });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
