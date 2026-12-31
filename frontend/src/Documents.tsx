import { useState } from 'react';
import type { Resume } from './samples';
import { readResume, validate } from './pdf';
import { Icon } from './icons';
import { Dialog } from './Dialog';

export function FileIcon() {
  return <svg width="24" height="27" viewBox="0 0 26 29" aria-hidden="true">
    <path d="M5 1.5h11l7 7V26a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 26V3A1.5 1.5 0 0 1 5 1.5Z" fill="white" stroke="#e35349" strokeWidth="1.5" />
    <path d="M16 2v7h7" stroke="#e35349" strokeWidth="1.5" fill="#ffd8d4" />
    <rect y="13" width="22" height="10.5" rx="2.25" fill="#da3c34" />
    <text x="3" y="21" fontSize="8.5" fontWeight="bold" fontFamily="Arial" fill="white">PDF</text>
  </svg>;
}

export function PrintCopy({
  doc
}: {
  doc: Resume;
}) {
  return <div className="print-copy">{doc.text.split('\n').map((line, i) => i === 0 ? <h1 key={i}>{line}</h1> : /^[A-Z &]{3,}$/.test(line) ? <h2 key={i}>{line}</h2> : <p key={i}>{line}</p>)}</div>;
}

export function download(name: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {
    type: 'text/plain;charset=utf-8'
  }));
  a.download = name.replace(/\.(pdf|txt)$/i, '') + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
type Props = {
  docs: Resume[];
  active: Resume;
  edit: boolean;
  upload: boolean;
  useDoc: (d: Resume) => void;
  close: () => void;
  remove: (id: string) => void;
};

export function Documents({
  docs,
  active,
  edit,
  upload,
  useDoc,
  close,
  remove
}: Props) {
  const [view, setView] = useState<'list' | 'upload' | 'edit'>(upload ? 'upload' : edit ? 'edit' : 'list');
  const [doc, setDoc] = useState<Resume>(active);
  const [text, setText] = useState(upload ? '' : active.text);
  const [filename, setFilename] = useState('Sample résumé.txt');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const open = (d: Resume) => {
    setDoc(d);
    setText(d.text);
    setError('');
    setView('edit');
  };
  const load = async (file?: File) => {
    if (!file) return;
    setError('');
    setBusy(true);
    setText('');
    setFilename('Sample résumé.txt');
    try {
      const s = await readResume(file);
      setText(s);
      setFilename(file.name);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const submit = () => {
    try {
      const body = validate(text);
      if (view === 'edit' && doc.text === body) {
        useDoc(doc);
        return;
      }
      useDoc({
        id: crypto.randomUUID(),
        name: view === 'upload' ? filename : 'Edited résumé · ' + (docs.length + 1) + '.txt',
        text: body
      });
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return <Dialog title={view === 'list' ? 'Your résumés' : view === 'upload' ? 'Try another résumé' : 'Review résumé'} close={close}>
    {view === 'list' ? <>
      <p className="sub">Choose a fictional résumé to see how the match changes. Extra copies stay in this tab until you refresh.</p>
      {docs.map(d => <div className="doc-row" key={d.id}>
        <button className="plain row flex-1 min-w-0" onClick={() => useDoc(d)}>
          {/pdf$/i.test(d.name) ? <FileIcon /> : <Icon name="FileText" />}
          <span className="truncate">{d.name}</span>{active.id === d.id && <Icon name="Check" />}
        </button>
        <button className="icon-btn" aria-label={'View ' + d.name} title="View or edit" onClick={() => open(d)}><Icon name="Eye" /></button>
        {!d.original && <button className="icon-btn" aria-label={'Remove ' + d.name} onClick={() => remove(d.id)}><Icon name="Trash2" /></button>}
      </div>)}
      <button className="btn full mt" onClick={() => {
        setText('');
        setFilename('Sample résumé.txt');
        setView('upload');
      }}><Icon name="Upload" />Upload or paste résumé</button>
    </> : <>
      <p className="sub"><strong>Fictional data only.</strong> Files and text stay in your browser. The scoring API receives skill levels, graduation month and check results.</p>
      {view === 'upload' ? <label className="file-zone" onDragOver={e => e.preventDefault()} onDrop={e => {
        e.preventDefault();
        if (!busy) void load(e.dataTransfer.files[0]);
      }}>
        <input type="file" accept=".pdf,.txt" disabled={busy} onChange={e => {
          void load(e.target.files?.[0]);
          e.target.value = '';
        }} />
        <Icon name="Upload" size={25} /><b>{busy ? 'Reading…' : 'Choose a file or drop it here'}</b><small>Text PDF or TXT · 5 MB max · up to 6 pages</small>
      </label> : <div className="doc-row"><Icon name="FileText" /><b className="truncate">{doc.name}</b></div>}
      <label className="label" htmlFor="source">{view === 'edit' ? 'Edit a copy' : text ? 'Check the extracted text' : 'Or paste fictional résumé text'}</label>
      <textarea id="source" value={text} disabled={busy} placeholder={'Jamie Lee\nExpected graduation: May 2028\nProjects\n• Built a job board with React...'} rows={view === 'edit' ? 14 : 7} onChange={e => {
        setText(e.target.value);
        setError('');
      }} />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions wrap">
        <button className="btn" disabled={busy} onClick={() => {
          setView('list');
          setError('');
        }}>Back</button>
        <button className="btn dark" disabled={busy || !text.trim()} onClick={submit}><Icon name="Sparkles" />Analyze résumé</button>
      </div>
      {view === 'edit' && <button className="link mt" onClick={() => download(doc.name, text)}>Download text</button>}
    </>}
  </Dialog>;
}
