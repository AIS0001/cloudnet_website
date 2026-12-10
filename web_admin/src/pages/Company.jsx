import { useState } from 'react';
import api from '../api';
import { Field, Loaded, Messages, PageBanner, useAction, useLoad, useUnsavedWarning } from '../components/ui';

export default function Company() {
  const state = useLoad(() => api.get('/company'));
  return (
    <>
      <PageBanner title="Company" subtitle="Contact details used by Clario Assistant, llms.txt and search engines" />
      <Loaded state={state}>{(data) => <Editor initial={data} />}</Loaded>
    </>
  );
}

function Editor({ initial }) {
  const [d, setD] = useState(initial.details);
  const [saved, setSaved] = useState(initial.saved);
  const [dirty, setDirty] = useState(false);
  const save = useAction();
  useUnsavedWarning(dirty);
  const field = (key, label, props = {}) => <Field label={label} value={d[key]} onChange={(v) => { setD((x) => ({ ...x, [key]: v })); setDirty(true); }} {...props} />;

  const submit = (e) => {
    e.preventDefault();
    save.act(async () => {
      const { data } = await api.put('/company', d);
      setD(data.details);
      setSaved(true);
      setDirty(false);
    }, 'Company details saved.');
  };

  return (
    <form onSubmit={submit}>
      {!saved && <div className="alert info">These are the details currently printed on your website. Check them and press Save.</div>}
      <div className="card form wide">
        <h2>Company and phone</h2>
        {field('company', 'Company name', { required: true })}
        <div className="row">
          {field('phone', 'Phone', { required: true, type: 'tel' })}
          {field('whatsapp', 'WhatsApp', { required: true, type: 'tel', hint: 'With country code, e.g. +66 94 871 2350' })}
        </div>
        {field('email', 'Email', { type: 'email' })}
      </div>
      <div className="card form wide">
        <h2>Office address</h2>
        {field('address', 'Address (English)', { required: true, textarea: true })}
        {field('addressTh', 'Address (Thai)', { textarea: true })}
        {field('mapUrl', 'Google Maps link', { placeholder: 'https://maps.app.goo.gl/…' })}
        <div className="row">
          {field('lat', 'Latitude', { hint: 'Optional. Fill both or neither.' })}
          {field('lng', 'Longitude')}
        </div>
      </div>
      <div className="card form wide">
        <h2>LINE, WeChat and Facebook</h2>
        <div className="row">{field('lineId', 'LINE ID')}{field('lineUrl', 'LINE link', { placeholder: 'https://line.me/…' })}</div>
        {field('wechat', 'WeChat ID')}
        <div className="row">{field('facebookName', 'Facebook page name')}{field('facebookUrl', 'Facebook link')}</div>
      </div>
      <div className="alert info">The text on the website’s own pages (header, footer, contact page) is part of the website code and does not change from here.</div>
      <div className="savebar">
        <button className="btn primary" disabled={save.busy}>{save.busy ? 'Saving…' : 'Save company details'}</button>
        {dirty && <span className="muted">You have unsaved changes.</span>}
        <Messages error={save.error} ok={dirty ? '' : save.ok} />
      </div>
    </form>
  );
}
