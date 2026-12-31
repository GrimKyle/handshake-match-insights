import { useState, useEffect } from 'react';
import { jobs, skills, windowLabel, type Job } from '../../shared/catalog.ts';
import { Logo, Company } from './Brand';
import { Icon, type IconName } from './icons';
import { Insights } from './Insights';
import { Dialog } from './Dialog';
import { Documents, PrintCopy } from './Documents';
import { samples, type Resume } from './samples';

function JobDetail({
  job,
  saved,
  toggle,
  tailor,
  apply,
  applied
}: {
  job: Job;
  saved: boolean;
  toggle: () => void;
  tailor: () => void;
  apply: () => void;
  applied: boolean;
}) {
  const facts: [IconName, string, string][] = [['DollarSign', '$' + job.pay + '/hr', ''], ['MapPin', job.mode + ' · ' + job.place, ''], ['BriefcaseBusiness', 'Internship', 'Full-time · ' + job.dates], ['GraduationCap', 'Graduation window', windowLabel(job)]];
  return <article className="job">
    <div className="row company"><Company id={job.id} /><div><strong>{job.company}</strong><p>{job.industry}</p></div></div>
    <h1>{job.title}</h1>
    <p className="post">Summer 2027 <span>·</span> Apply by {job.deadline}</p>
    <div className="actions">
      <button className={'btn' + (saved ? ' saved' : '')} onClick={toggle} aria-pressed={saved}><Icon name="Bookmark" size={17} solid={saved} />{saved ? 'Saved' : 'Save'}</button>
      <button className="btn dark" onClick={apply}>{applied && <Icon name="Check" size={16} />}{applied ? 'Applied' : 'Quick apply'}</button>
      <button className="btn" onClick={tailor}><Icon name="PenLine" size={17} />Tailor résumé</button>
    </div>
    <section><h2>At a glance</h2>
      {facts.map(([icon, title, sub]) => <div className="fact" key={title}><Icon name={icon} size={20} /><div><strong>{title}</strong>{sub && <p>{sub}</p>}</div></div>)}
    </section>
    <section><h2>Job description</h2><h3>About the role</h3><p>{job.summary}</p>
      <h3>What you’ll do</h3><ul>{job.duties.map(t => <li key={t}>{t}</li>)}</ul>
      <h3>What we’re looking for</h3>
      <p>{job.year ? 'A ' + job.year.join(' or ').toLowerCase() : 'A student'} pursuing a degree in {job.fields.join(', ')} or a related field. Expected graduation between {windowLabel(job).replace(' – ', ' and ')}.{job.workAuth ? ' US work authorization is required for this example role.' : ''}</p>
      <div className="chips">{job.weights.map(([id]) => <span key={id} className="tag">{skills[id][0]}</span>)}</div>
    </section>
  </article>;
}
type Modal = 'browse' | 'saved' | 'docs' | 'upload' | 'edit' | 'profile' | 'help' | 'apply' | null;

export default function App() {
  const [modal, setModal] = useState<Modal>(null);
  const [job, setJob] = useState(jobs[0]);
  const [docs, setDocs] = useState<Resume[]>(samples);
  const [doc, setDoc] = useState(samples[0]);
  const [saved, setSaved] = useState<string[]>([]);
  const [applied, setApplied] = useState<Record<string, string>>({});
  const [tab, setTab] = useState(0);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 3300);
    return () => clearTimeout(t);
  }, [message]);
  const close = () => {
    setModal(null);
    setQuery('');
  };
  const goMatch = () => requestAnimationFrame(() => document.querySelector('#match')?.scrollIntoView({
    block: 'start'
  }));
  const useDoc = (d: Resume) => {
    if (!docs.some(x => x.id === d.id)) setDocs([d, ...docs]);
    setDoc(d);
    setTab(0);
    close();
    goMatch();
    setMessage('Match updated for ' + d.name);
  };
  const saveEdit = (text: string) => {
    const version = {
      text,
      id: crypto.randomUUID(),
      name: 'Revised résumé ' + (docs.length - 2) + '.txt'
    };
    setDoc(version);
    setDocs([version, ...docs]);
    setMessage('Saved a revised copy. Original kept in Résumés.');
    setTab(1);
    goMatch();
  };
  const remove = (id: string) => {
    setDocs(docs.filter(d => d.id !== id));
    if (doc.id === id) setDoc(samples[0]);
  };
  const filtered = jobs.filter(j => (modal !== 'saved' || saved.includes(j.id) || applied[j.id]) && (j.company + ' ' + j.title + ' ' + j.place).toLowerCase().includes(query.toLowerCase()));
  const isSaved = saved.includes(job.id);
  return <>
    <header>
      <div className="navwrap">
        <button className="plain" aria-label="Handshake jobs" onClick={() => setModal('browse')}><Logo /></button>
        <nav aria-label="Student navigation">
          <button className="active" onClick={() => setModal('browse')}>Jobs</button>
          <button onClick={() => setModal('saved')}>My jobs</button>
          <button onClick={() => setModal('docs')}>Résumés</button>
        </nav>
        <div className="row utilities">
          <button className="plain row" onClick={() => setModal('help')} aria-label="How it works"><Icon name="CircleHelp" size={19} /><span>How it works</span></button>
          <button className="plain row" onClick={() => setModal('profile')} aria-label="Demo profile">
            <span className="avatar">{doc.text.split('\n')[0].trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || 'S'}</span><Icon name="ChevronDown" size={15} />
          </button>
        </div>
      </div>
    </header>
    <main>
      <div className="between context">
        <button className="plain row" onClick={() => setModal('browse')}><Icon name="ArrowLeft" size={17} />Back to jobs</button>
        <span className="demo">Student demo <span>·</span> Fictional data</span>
      </div>
      <div className="jobgrid">
        <JobDetail job={job} saved={isSaved} applied={!!applied[job.id]} apply={() => setModal('apply')} tailor={() => {
          setTab(1);
          goMatch();
        }} toggle={() => {
          setSaved(isSaved ? saved.filter(id => id !== job.id) : [...saved, job.id]);
          setMessage(isSaved ? 'Removed from saved jobs' : 'Saved to My jobs');
        }} />
        <Insights key={doc.id + job.id} job={job} doc={doc} openDocs={upload => setModal(upload ? 'upload' : 'docs')} onEdit={() => setModal('edit')} onSave={saveEdit} tab={tab} setTab={setTab} />
      </div>
    </main>
    <footer>Independent Handshake feature prototype · All students and companies are fictional.</footer>
    <PrintCopy doc={doc} />
    {message && <div className="toast" role="status"><Icon name="Check" />{message}</div>}
    {(modal === 'browse' || modal === 'saved') && <Dialog title={modal === 'browse' ? 'Browse jobs' : 'My jobs'} close={close}>
      <p className="sub">{modal === 'browse' ? 'Pick a sample listing to compare it with the same résumé.' : 'Jobs saved or applied to in this demo session.'}</p>
      <label className="search"><Icon name="Search" /><input placeholder="Search job title, company or city" aria-label="Search jobs" value={query} onChange={e => setQuery(e.target.value)} /></label>
      {filtered.map(j => <button className="plain job-row" key={j.id} onClick={() => {
        setJob(j);
        setTab(0);
        close();
        window.scrollTo(0, 0);
      }}>
        <Company id={j.id} /><span><b>{j.title}</b><small>{j.company} · {j.place}</small><small>{applied[j.id] ? 'Applied (demo)' : saved.includes(j.id) ? 'Saved' : ''}</small></span><Icon name="ChevronRight" />
      </button>)}
      {!filtered.length && <p className="sub">No jobs here yet. {query ? 'Try a different search.' : 'Save a job to find it here.'}</p>}
      {modal === 'saved' && <button className="btn mt" onClick={() => {
        setQuery('');
        setModal('browse');
      }}>Browse jobs</button>}
    </Dialog>}
    {(modal === 'docs' || modal === 'upload' || modal === 'edit') && <Documents docs={docs} active={doc} edit={modal === 'edit'} upload={modal === 'upload'} close={close} useDoc={useDoc} remove={remove} />}
    {modal === 'profile' && <Dialog title="Demo profile" close={close}>
      <p>This session uses a fictional student profile. Switch résumés to try another student. Refreshing clears your edits, saved jobs and demo applications.</p>
      <div className="doc-row"><Icon name="FileText" /><b className="truncate">{doc.name}</b></div>
      <div className="actions wrap"><button className="btn" onClick={() => setModal('docs')}>Résumés</button><button className="btn" onClick={() => setModal('saved')}>My jobs</button></div>
    </Dialog>}
    {modal === 'apply' && <Dialog title={applied[job.id] ? 'Demo application' : 'Quick apply'} close={close}>
      <h3>{job.title} · {job.company}</h3>
      <div className="doc-row"><Icon name="FileText" /><b className="truncate">{applied[job.id] || doc.name}</b></div>
      <p>This is a simulation. No application or résumé will be sent to an employer.</p>
      {applied[job.id] ? <button className="btn" onClick={() => {
        setApplied({
          ...applied,
          [job.id]: ''
        });
        close();
      }}>Remove demo application</button> : <div className="actions wrap"><button className="btn" onClick={() => setModal('docs')}>Change résumé</button><button className="btn dark" onClick={() => {
          setApplied({
            ...applied,
            [job.id]: doc.name
          });
          close();
          setMessage('Demo application saved in My jobs');
        }}>Simulate application</button></div>}
    </Dialog>}
    {modal === 'help' && <Dialog title="How Match insights works" close={close}>
      <p>Compare a fictional résumé with a listing before applying. This independent student demo does not connect to Handshake.</p>
      <h3>1. Check the evidence</h3><p>Open a skill to see what the analyzer found. A mention gets partial credit. A project example gets full credit.</p>
      <h3>2. Review eligibility separately</h3><p>Expand the eligibility row to review requirements. A strong skill match can still come with a graduation mismatch.</p>
      <h3>3. Improve or experiment</h3><p>Try a bullet edit in Improvements, or simulate new skills under What if? Changes only last until refresh. Export a text copy or print your revised version.</p>
      <p className="hint">Use fictional data only. PDF parsing runs locally. The API receives skill levels, graduation month and checklist results, never the document. Optional AI coaching uses only the sample role and a skill label.</p>
      <button className="btn dark" onClick={() => {
        close();
        goMatch();
      }}>View match insights</button>
    </Dialog>}
  </>;
}
