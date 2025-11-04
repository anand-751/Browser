import { useState, useEffect, useRef } from 'react';
import './BrowserTab.css';

function BrowserTab({ tab, onClose, onBack }) {
  const [isLoading, setIsLoading] = useState(true);
  const webviewRef = useRef(null);

  useEffect(() => {
    const webview = webviewRef.current;
    if (!webview) return;

    // Start loading when URL changes
    const handleStart = () => setIsLoading(true);
    const handleStop = () => setIsLoading(false);

    webview.addEventListener('did-start-loading', handleStart);
    webview.addEventListener('did-stop-loading', handleStop);

    // Set URL after small timeout to let React render first
    webview.src = tab.url;

    return () => {
      webview.removeEventListener('did-start-loading', handleStart);
      webview.removeEventListener('did-stop-loading', handleStop);
    };
  }, [tab.url]);

  return (
    <div className="browser-tab">
      <div className="browser-header">
        <button onClick={onBack} className="control-btn back-btn">←</button>
        <span className="tab-title">{tab.title || tab.url}</span>
        <button onClick={onClose} className="control-btn close-btn">×</button>
      </div>

      <div className="browser-content">
        {isLoading && (
          <div className="floating-loader">
            <div className="spinner"></div>
            <span>Loading...</span>
          </div>
        )}
        <webview
          ref={webviewRef}
          style={{ width: '100%', height: '100%' }}
          partition={`persist:webview-${tab.id}`}
          allowpopups="true"
        />
      </div>
    </div>
  );
}

export default BrowserTab;
