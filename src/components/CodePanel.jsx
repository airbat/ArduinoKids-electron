import { useEffect, useRef, useState, memo } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorState } from '@codemirror/state';
import { Copy, Check, Download } from 'lucide-react';
import { t } from '../i18n';
import { downloadBlob } from '../utils/fileExchange';

function CodePanel({ code, locale = 'fr' }) {
  const [copied, setCopied] = useState(false);
  const editorRef = useRef(null);
  const viewRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current) return;
    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        cpp(),
        oneDark,
        EditorView.editable.of(false),
        EditorView.theme({ '&': { height: '100%' } }),
      ],
    });
    const view = new EditorView({ state, parent: editorRef.current });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === code) return;
    view.dispatch({ changes: { from: 0, to: current.length, insert: code } });
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadBlob('mon_programme.ino', new Blob([code], { type: 'text/plain' }));
  };

  return (
    <div className="code-panel">
      <div className="code-header">
        <span className="code-title">
          <span className="code-dot" />
          {t(locale, 'ui.codeTitle')}
        </span>
        <div className="code-actions">
          <button type="button" className="icon-btn" onClick={handleCopy} title={t(locale, 'ui.copy')}>
            {copied ? <Check size={16} color="#2ecc71" /> : <Copy size={16} />}
            <span>{copied ? t(locale, 'ui.copied') : t(locale, 'ui.copy')}</span>
          </button>
          <button type="button" className="icon-btn" onClick={handleDownload} title={`${t(locale, 'ui.download')} .ino`}>
            <Download size={16} />
            <span>{t(locale, 'ui.download')}</span>
          </button>
        </div>
      </div>
      <div
        ref={editorRef}
        className="code-content"
        style={{ height: 'calc(100% - 48px)', overflow: 'auto' }}
      />
    </div>
  );
}

export default memo(CodePanel);
