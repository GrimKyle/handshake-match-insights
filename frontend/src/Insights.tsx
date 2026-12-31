import { useState, useEffect, useMemo, useRef } from 'react';
import { type Skill, type Job } from '../../shared/catalog.ts';
import { evaluate, type Report, type Check } from '../../shared/score.ts';
import { alternatives, extract } from './extract';
import { requestMatch } from './client';
import { Glider } from './Brand';
import { Dialog } from './Dialog';
import { FileIcon, download } from './Documents';
import { Icon } from './icons';
import type { Resume } from './samples';
type Row = Report['rows'][number];
type Evidence = Partial<Record<Skill, string>>;
const joinNames = (list: Row[]) => new Intl.ListFormat('en', {
  type: 'conjunction'
}).format(list.slice(0, 2).map(r => r.name));
const tone = (score: number) => score >= 90 ? 'Excellent match' : score >= 75 ? 'Strong match' : score >= 50 ? 'Partial match' : 'Early match';

export function ScoreRing({
  score
}: {
  score: number;
}) {
  return <div className="ring" aria-label={score + '% skill match'}>
    <svg viewBox="0 0 112 112" aria-hidden="true">
      <circle cx="56" cy="56" r="50" fill="none" stroke="#ecedea" strokeWidth="9" />
      {score > 0 && <circle cx="56" cy="56" r="50" fill="none" stroke={score >= 70 ? '#13865a' : score >= 40 ? '#ba7808' : '#7362bd'} strokeWidth="9" pathLength="100" strokeDasharray={score + ' 100'} strokeLinecap="round" transform="rotate(-90 56 56)" />}
    </svg>
    <strong>{score}<span>%</span></strong>
  </div>;
}

function Eligibility({
  checks
}: {
  checks: Check[];
}) {
  const [open, setOpen] = useState(false);
  const issue = checks.find(c => c.status === 'outside') || checks.find(c => c.status === 'check');
  const status = issue?.status || 'match';
  return <div className={'elig ' + status}>
    <button className="plain" onClick={() => setOpen(!open)} aria-expanded={open}>
      <Icon name={status === 'outside' ? 'TriangleAlert' : status === 'check' ? 'Info' : 'CircleCheck'} size={20} />
      <span><b>{issue ? issue.name + (status === 'outside' ? ' outside range' : ' needs review') : 'All eligibility checks match'}</b>
      {!open && <small>{issue ? issue.detail : 'Based on this résumé and the sample job listing.'}</small>}</span>
      <Icon name={open ? 'ChevronDown' : 'ChevronRight'} size={18} />
    </button>
    {open && <div className="checklist">{checks.map(c => <div key={c.name}>
      <strong>{c.name} · {c.status === 'match' ? 'Matches' : c.status === 'outside' ? 'Outside range' : 'Review'}</strong><p>{c.detail}</p>
    </div>)}<p>Eligibility does not change the skill score. Confirm any discrepancies with the employer.</p></div>}
  </div>;
}

function Skills({
  report,
  evidence,
  onPlan
}: {
  report: Report;
  evidence: Evidence;
  onPlan: () => void;
}) {
  const [selected, setSelected] = useState<Skill | null>(null);
  const row = report.rows.find(r => r.id === selected);
  const group = (items: Row[], label: string, positive: boolean) => items.length > 0 && <div className="skill-group">
    <h3>{label} <span>({items.length})</span></h3>
    <div className="chips">{items.map(r => <button key={r.id} aria-pressed={selected === r.id} onClick={() => setSelected(selected === r.id ? null : r.id)} className={'chip ' + (positive ? 'met' : 'gap')}>
      <Icon size={15} name={positive ? 'Check' : r.level === 'missing' ? 'Plus' : 'CircleMinus'} />{r.name}
    </button>)}</div>
    {row && items.some(item => item.id === row.id) && <div className="detail">
      <div className="between"><b>{row.name} · {row.points}/{row.weight} points</b>
        <button className="icon-btn" onClick={() => setSelected(null)} aria-label="Close evidence"><Icon name="X" size={16} /></button>
      </div>
      {evidence[row.id] ? <p>“{evidence[row.id]}”</p> : <p>No explicit example found. Check your projects before adding this skill.</p>}
      {row.level === 'related' && <p>This example uses related concepts. Verify that the actual skill applies.</p>}
      {row.level === 'listed' && <p>Mentioned without a clear example. Explain what you did with it.</p>}
      {!positive && <p><b>Try this:</b> {row.tip}</p>}
    </div>}
  </div>;
  return <div className="tabbody">
    {group(report.strong, 'Matched skills', true)}
    {group(report.gaps, 'Skills to strengthen', false)}
    <p className="hint">Select a skill to see the evidence behind it.</p>
    <button className="btn full dark" onClick={onPlan}>Improve my résumé <Icon name="ArrowRight" /></button>
  </div>;
}

function Rewrite({
  doc,
  onSave,
  close
}: {
  doc: Resume;
  onSave: (text: string) => void;
  close: () => void;
}) {
  const candidates = useMemo(() => alternatives(doc.text), [doc]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState(candidates[0]?.draft ?? '');
  const suggestion = candidates[index];
  const valid = draft.trim() && draft.trim() !== suggestion?.line && !draft.includes('[');
  const accept = () => {
    const lines = doc.text.split(/\r?\n/);
    const prefix = suggestion.raw.slice(0, suggestion.raw.indexOf(suggestion.line));
    lines[suggestion.index] = prefix + draft.trim();
    onSave(lines.join('\n'));
    close();
  };
  return <Dialog title="Polish a bullet" close={close}>
    {suggestion ? <><p className="sub">Choose an example. Review the facts and edit the suggestion before saving a copy.</p>
      <label htmlFor="pick" className="label">Original bullet</label>
      <select id="pick" value={index} onChange={e => {
        const n = Number(e.target.value);
        setIndex(n);
        setDraft(candidates[n].draft);
      }}>
        {candidates.map((item, i) => <option key={i} value={i}>{i + 1}. {item.line.slice(0, 70)}</option>)}
      </select>
      <blockquote>{suggestion.line}</blockquote>
      <label htmlFor="draft" className="label">Suggested wording</label>
      <textarea id="draft" rows={4} value={draft} onChange={e => setDraft(e.target.value)} maxLength={750} />
      <p className="sub">{draft.includes('[') ? 'Replace the bracketed prompt with an accurate outcome to continue.' : 'Only keep statements you can verify. Your original stays available under Résumés.'}</p>
      <div className="actions wrap"><button className="btn" onClick={close}>Discard</button>
        <button className="btn dark" disabled={!valid} onClick={accept}>Save copy & reanalyze</button></div>
    </> : <p>Add a project bullet to the résumé first, then try again.</p>}
  </Dialog>;
}

function Improvements({
  doc,
  report,
  onEdit,
  onSave,
  askCoach,
  evidence
}: {
  evidence: Evidence;
  doc: Resume;
  report: Report;
  onEdit: () => void;
  onSave: (text: string) => void;
  askCoach?: () => Promise<string | null>;
}) {
  // Prefer a concrete, role-specific example over a generic profile summary.
  const examples = new Map<string, number>();
  for (const r of report.strong) {
    const line = evidence[r.id];
    if (line) examples.set(line, (examples.get(line) ?? 0) + r.points);
  }
  const best = Array.from(examples).sort((a, b) => b[1] - a[1])[0]?.[0];
  const [editing, setEditing] = useState(false);
  const [advice, setAdvice] = useState('');
  const [pending, setPending] = useState(false);
  const ask = async () => {
    setPending(true);
    try {
      setAdvice((await askCoach?.()) || 'AI coaching is unavailable. The project suggestions above still work.');
    } finally {
      setPending(false);
    }
  };
  return <div className="tabbody improve">
    <h3>Recruiter perspective</h3>
    <p>{report.strong.length ? 'Your clearest evidence is in ' + joinNames(report.strong) + '. Put that work near the top of your résumé.' : 'Lead with a project that demonstrates what you built.'} {report.gaps.length ? 'The listing also emphasizes ' + joinNames(report.gaps) + '. Add concrete examples if you have them.' : 'You cover each skill. Make the scope of your contributions easy to verify.'}</p>
    {best && <blockquote><b>Example to lead with</b><p>“{best}”</p></blockquote>}
    <h3>Résumé strength <span>· {report.count}/4 checks</span></h3>
    {report.quality.map(q => <div className="quality" key={q.label}><Icon name={q.pass ? 'CircleCheck' : 'CircleAlert'} size={17} /><span>{q.label}{!q.pass && <small>{q.tip}</small>}</span></div>)}
    <button className="btn dark full mt" onClick={() => setEditing(true)}><Icon name="WandSparkles" />Rewrite a bullet</button>
    <button className="btn full mt" onClick={onEdit}>Review or edit full résumé</button>
    {report.gaps.length > 0 && <><h3>Projects to close the gap</h3>
      {report.gaps.slice(0, 3).map(r => <div className="project" key={r.id}><b>{r.name}</b><p>{r.tip}</p></div>)}</>}
    {askCoach && <><button className="btn mt" onClick={ask} disabled={pending}><Icon name="Sparkles" />{pending ? 'Asking…' : 'Get an AI project idea'}</button>
      <p className="hint">Only the role and top skill label go to the configured AI provider.</p>
      {advice && <p role="status" className="detail">{advice}</p>}</>}
    <div className="actions wrap"><button className="link" onClick={() => download(doc.name, doc.text)}>Download TXT</button>
      <button className="link" onClick={() => window.print()}>Print / Save PDF</button>
    </div>
    {editing && <Rewrite doc={doc} close={() => setEditing(false)} onSave={onSave} />}
  </div>;
}

function Simulator({
  report
}: {
  report: Report;
}) {
  const [checked, setChecked] = useState<Skill[]>([]);
  const delta = report.gaps.filter(r => checked.includes(r.id)).reduce((n, r) => n + r.weight - r.points, 0);
  return <div className="tabbody">
    <h3>What if you added these skills?</h3>
    <p className="sub">See how a verified project example could change your skill match. Your résumé and eligibility stay the same.</p>
    <div className="simulation" aria-live="polite">
      <div className="between"><span>Potential match</span><b>+{delta} pts</b></div>
      <div className="row"><strong>{report.score}%</strong><Icon name="ArrowRight" size={24} /><strong>{report.score + delta}%</strong></div>
      <div className="bar"><i style={{
          width: report.score + '%'
        }} /><i style={{
          width: delta + '%'
        }} /></div>
    </div>
    {report.gaps.map(r => <label key={r.id} className="choice">
      <input type="checkbox" checked={checked.includes(r.id)} onChange={e => setChecked(e.target.checked ? [...checked, r.id] : checked.filter(id => id !== r.id))} />
      <span><b>{r.name}</b><small>{r.tip}</small></span><b>+{r.weight - r.points}</b>
    </label>)}
    {!report.gaps.length ? <p>All skills are already demonstrated. Try a different résumé to explore gaps.</p> : <button className="link mt" onClick={() => setChecked([])}>Reset simulation</button>}
  </div>;
}

export function Insights({
  job,
  doc,
  tab,
  setTab,
  openDocs,
  onEdit,
  onSave
}: {
  job: Job;
  doc: Resume;
  tab: number;
  setTab: (tab: number) => void;
  openDocs: (upload: boolean) => void;
  onEdit: () => void;
  onSave: (s: string) => void;
}) {
  const {
    signals,
    evidence
  } = useMemo(() => extract(job, doc.text), [job, doc]);
  const [result, setResult] = useState<Awaited<ReturnType<typeof requestMatch>> | null>(null);
  const [about, setAbout] = useState(false);
  const [key, setKey] = useState(0);
  const tablist = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    requestMatch(job, signals).then(data => {
      if (live) setResult(data);
    });
    return () => {
      live = false;
    };
  }, [job, signals, key]);
  const report = result?.report ?? evaluate(job, signals);
  const {
    score,
    strong,
    rows,
    gaps
  } = report;
  const select = (i: number) => {
    setTab(i);
    tablist.current?.querySelectorAll('button')[i]?.focus({
      preventScroll: true
    });
  };
  return <section className="insights" id="match" aria-label="Match insights">
    <div className="banner"><Glider /><div><h2>Match insights</h2><p>See how your résumé fits this job.</p></div></div>
    <div className="panel">
      <div className="doc-controls">
        <button className="btn min-w-0 file-select" onClick={() => openDocs(false)} aria-label={'Choose résumé: ' + doc.name}>
          {/pdf$/i.test(doc.name) ? <FileIcon /> : <Icon name="FileText" />}
          <span className="truncate">{doc.name}</span><Icon name="ChevronDown" size={17} />
        </button>
        <button className="btn upload" onClick={() => openDocs(true)} aria-label="Upload résumé"><Icon name="Upload" size={17} /> <span>Upload</span></button>
      </div>
      <div className="score" aria-live="polite"><ScoreRing score={score} />
        <div><h2>{tone(score)}</h2>
          <p>You demonstrate {strong.length} of {rows.length} skills. {gaps.length ? 'Focus on ' + joinNames(gaps) + ' to strengthen your match.' : 'Check your examples for specific outcomes.'}</p>
          <button className="link" onClick={() => setAbout(true)}>How it’s scored <Icon name="Info" size={14} /></button>
        </div>
      </div>
      <Eligibility checks={report.checks} />
      <div className="tabs" ref={tablist} role="tablist" aria-label="Match details">
        {['Skills breakdown', 'Improvements', 'What if?'].map((title, i) => <button role="tab" key={i} id={'tab' + i} aria-selected={i === tab} aria-controls="tab-content" tabIndex={i === tab ? 0 : -1} onClick={() => select(i)} onKeyDown={e => {
          if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            select((i + (e.key === 'ArrowLeft' ? 2 : 1)) % 3);
          }
        }}>{title}</button>)}
      </div>
      <div role="tabpanel" aria-labelledby={'tab' + tab} id="tab-content">
        {tab === 0 ? <Skills report={report} evidence={evidence} onPlan={() => select(1)} /> : tab === 1 ? <Improvements evidence={evidence} report={report} doc={doc} onEdit={onEdit} onSave={onSave} askCoach={result?.enabled ? async () => (await requestMatch(job, signals, true)).tip : undefined} /> : <Simulator report={report} />}
      </div>
      <p className="disclaimer">Skill coverage only. This score doesn’t predict a hiring decision.</p>
    </div>
    {about && <Dialog title="How your score works" close={() => setAbout(false)}>
      <p className="sub">These sample weights add up to 100. A skill used in a work or project example earns full points. A mention or a closely related example earns half. Missing evidence earns zero.</p>
      {rows.map(r => <div key={r.id} className="between weight"><span>{r.name} <small>· {r.level}</small></span><b>{r.points}/{r.weight}</b></div>)}
      <div className="between weight"><b>Skill match</b><b>{score}/100</b></div>
      <p className="sub">Graduation, eligibility and résumé writing checks are separate. These rules can miss context. Check the original listing and confirm your evidence.</p>
      <p className="hint">{!result ? 'Checking…' : result.local ? 'Local scoring · no API connection' : 'Scored by the Match Insights API'}</p>
      {result?.local && location.protocol !== 'file:' && <button className="link" onClick={() => {
        setResult(null);
        setKey(key + 1);
      }}>Retry connection</button>}
    </Dialog>}
  </section>;
}
