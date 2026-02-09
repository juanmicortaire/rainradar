import { Component } from 'react';

/**
 * Error Boundary Component
 *
 * Catches JavaScript errors anywhere in the child component tree,
 * logs those errors, and displays a fallback UI
 */
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // Log error details
        console.error('Error caught by boundary:', error, errorInfo);

        // Update state with error details
        this.setState({
            error,
            errorInfo
        });

        // You could also log to an error reporting service here
        // e.g., Sentry, LogRocket, etc.
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        });
    };

    render() {
        if (this.state.hasError) {
            // Custom fallback UI
            if (this.props.fallback) {
                return this.props.fallback;
            }

            // Default fallback UI
            return (
                <div style={{
                    padding: '2rem',
                    textAlign: 'center',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                    border: '2px solid rgba(220, 38, 38, 0.3)',
                    borderRadius: '8px',
                    margin: '1rem'
                }}>
                    <h2 style={{ color: '#dc2626', marginBottom: '1rem' }}>
                        Something went wrong
                    </h2>
                    <p style={{ color: '#666', marginBottom: '1rem' }}>
                        {this.state.error?.message || 'An unexpected error occurred'}
                    </p>
                    <button
                        onClick={this.handleReset}
                        style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#dc2626',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '1rem'
                        }}
                    >
                        Try Again
                    </button>
                    {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                        <details style={{
                            marginTop: '1rem',
                            textAlign: 'left',
                            backgroundColor: 'rgba(0, 0, 0, 0.05)',
                            padding: '1rem',
                            borderRadius: '4px',
                            fontSize: '0.875rem'
                        }}>
                            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
                                Error Details (Development Only)
                            </summary>
                            <pre style={{
                                marginTop: '0.5rem',
                                overflow: 'auto',
                                fontSize: '0.75rem'
                            }}>
                                {this.state.error?.stack}
                                {'\n\n'}
                                {this.state.errorInfo.componentStack}
                            </pre>
                        </details>
                    )}
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
