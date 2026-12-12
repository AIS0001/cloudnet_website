import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { Field, Loaded, Messages, PageBanner, useAction, useLoad, useUnsavedWarning } from '../components/ui';

const TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const MODES = ['On-site', 'Hybrid', 'Remote', 'Field work'];
const EMPTY = {
  title: '', department: '', location: '', jobType: 'Full-time', workMode: '', experience: '', salary: '', openings: 1,
  summary: '', description: '', responsibilities: [], requirements: [], benefits: [], applyEmail: '', featured: false, status: 'open', closingDate: '',
};

export default function JobEdit() {
  const { id } = useParams();
  const state = useLoad(() => (id ? api.get(`/jobs/${id}`) : Promise.resolve({ data: { job: EMPTY } })), id || 'new');
  return (
    <>
      <PageBanner title={id ? 'Edit vacancy' : 'Post a vacancy'} subtitle="This is what job seekers read on the website">
        <Link className="btn outline" to="/jobs">Back to vacancies</Link>
      </PageBanner>
      <Loaded state={state}>{({ job }) => <Editor key={job.id || 'new'} initial={job} />}</Loaded>
    </>
  );
}

function Editor({ initial }) {
  const nav = useNavigate();
  const [job, setJob] = useState({ ...initial, closingDate: initial.closingDate || '' });
  // The three lists are edited as plain text, one point per line.
  const [text, setText] = useState({ responsibilities: initial.responsibilities.join('\n'), requirements: initial.requirements.join('\n'), benefits: initial.benefits.join('\n') });
  const [dirty, setDirty] = useState(false);
  const save = useAction();
  const [brief, setBrief] = useState('');
  const [writing, setWriting] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiDone, setAiDone] = useState(false);
  useUnsavedWarning(dirty);

  const change = (key) => (value) => { setJob((j) => ({ ...j, [key]: value })); setDirty(true); };
  const changeText = (key) => (value) => { setText((t) => ({ ...t, [key]: value })); setDirty(true); };
  const input = (key, label, props = {}) => <Field label={label} value={job[key] ?? ''} onChange={change(key)} {...props} />;
  const list = (key, label, hint) => <Field label={label} value={text[key]} onChange={changeText(key)} textarea rows={7} hint={hint} />;

  // The assistant reads a few lines about the job and fills the whole form. Staff review it before posting.
  const writeWithAi = async () => {
    setWriting(true); setAiError(''); setAiDone(false);
    try {
      const { data } = await api.post('/ai/job', { brief });
      const { responsibilities, requirements, benefits, ...fields } = data;
      setJob((j) => ({ ...j, ...fields }));
      setText({ responsibilities: responsibilities.join('\n'), requirements: requirements.join('\n'), benefits: benefits.join('\n') });
      setDirty(true); setAiDone(true);
    } catch (e) {
      setAiError(e.response?.data?.error || 'The assistant could not write the vacancy. Please try again.');
    }
    setWriting(false);
  };

  const submit = (e) => {
    e.preventDefault();
    save.act(async () => {
      const body = { ...job, ...text };
      if (job.id) await api.put(`/jobs/${job.id}`, body);
      else await api.post('/jobs', body);
      setDirty(false);
      nav('/jobs');
    });
  };

  return (
    <form onSubmit={submit}>
      <div className="card form wide">
        <h2>✨ Write with AI</h2>
        <p className="muted">Tell us about the job in a few lines. The assistant studies it and fills in every field below. You can edit anything before you post.</p>
        <Field label="About the job" value={brief} onChange={setBrief} textarea rows={4} max={2500} placeholder="e.g. We need 2 sales executives in Pattaya to visit restaurants and bars and sell our POS software. Salary 20-30k plus commission. Experience in hospitality sales is a plus. Urgent." />
        <div>
          <button type="button" className="btn primary" disabled={writing || brief.trim().length < 10} onClick={writeWithAi}>{writing ? <><span className="spin" />Writing…</> : '✨ Write with AI'}</button>
          {aiDone && <span className="muted" style={{ marginLeft: 12 }}>Done. Please read the form and fix anything that is not right.</span>}
        </div>
        {aiError && <p className="error">{aiError}</p>}
      </div>

      <div className="card form wide">
        <h2>The position</h2>
        {input('title', 'Job title', { required: true, max: 160, placeholder: 'e.g. Sales Executive' })}
        <div className="row">
          {input('department', 'Department', { max: 80, placeholder: 'e.g. Sales & Marketing' })}
          {input('location', 'Location', { required: true, max: 160, placeholder: 'e.g. Pattaya, Chonburi' })}
        </div>
        <div className="row three">
          <label>Job type
            <select value={job.jobType} onChange={(e) => change('jobType')(e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label>Work style
            <select value={job.workMode} onChange={(e) => change('workMode')(e.target.value)}><option value="">Not stated</option>{MODES.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label>Number of openings
            <input type="number" min="1" max="99" value={job.openings} onChange={(e) => change('openings')(e.target.value)} />
          </label>
        </div>
        <div className="row">
          {input('experience', 'Experience', { max: 80, placeholder: 'e.g. 1-3 years' })}
          {input('salary', 'Salary', { max: 120, placeholder: 'e.g. ฿20,000 - ฿30,000, or Negotiable', hint: 'Shown on the job card. Leave empty to hide it.' })}
        </div>
      </div>

      <div className="card form wide">
        <h2>What job seekers read</h2>
        {input('summary', 'Short summary', { required: true, textarea: true, rows: 3, max: 400, ideal: 160, hint: 'Two sentences. It appears on the job card.' })}
        {input('description', 'About the role', { textarea: true, rows: 6, max: 6000, hint: 'Optional. A few paragraphs about the job and the team.' })}
        {list('responsibilities', 'Responsibilities', 'One point per line.')}
        {list('requirements', 'Requirements', 'One point per line.')}
        {list('benefits', 'What we offer (optional)', 'One point per line. Leave empty to hide this section.')}
      </div>

      <div className="card form wide">
        <h2>Publishing</h2>
        <div className="row three">
          <label>Status
            <select value={job.status} onChange={(e) => change('status')(e.target.value)}>
              <option value="open">Open: shown on the website</option>
              <option value="draft">Draft: hidden</option>
              <option value="closed">Closed: hidden</option>
            </select>
          </label>
          {input('closingDate', 'Closing date (optional)', { type: 'date', hint: 'It leaves the website after this day.' })}
          {input('applyEmail', 'Send applications to', { type: 'email', max: 190, placeholder: 'info@cloudnetsoftwares.com', hint: 'Leave empty to use the company email.' })}
        </div>
        <label className="check">
          <input type="checkbox" checked={job.featured} onChange={(e) => change('featured')(e.target.checked)} /> Mark as urgent hiring (shows an “Urgent” badge)
        </label>
      </div>

      <div className="savebar">
        <button className="btn primary" disabled={save.busy}>{save.busy ? 'Saving…' : job.id ? 'Save changes' : 'Post vacancy'}</button>
        {dirty && <span className="muted">You have unsaved changes.</span>}
        <Messages error={save.error} />
      </div>
    </form>
  );
}
