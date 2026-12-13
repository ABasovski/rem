import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from '../shared/supabase';
import './admin.css';
import apartmentSheet from '../assets/apartments.png';

const emptyApartment = { name: '', description: '', location: 'Скопје, Северна Македонија', bedrooms: 2, bathrooms: 1, area: '', stay: 'short', price: '', image: '', tile: 0, published: false, catalog_visible: true };
const category = { short: 'Short stay', long: 'Long stay', sale: 'For sale' };
const statuses = ['new', 'read', 'replied', 'archived'];
const date = value => new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const messageOf = error => error?.message || 'Something went wrong. Please try again.';
function Thumbnail({ apartment }) {
  const tile = apartment.tile || 0;
  return <div className="apt-thumbnail" style={apartment.image ? { backgroundImage: `url(${apartment.image})` } : { backgroundImage: `url(${apartmentSheet})`, backgroundSize: '400% 300%', backgroundPosition: `${tile % 4 * 100 / 3}% ${Math.floor(tile / 4) * 50}%` }} />;
}

function Admin() {
  const [session, setSession] = useState(null);
  const [access, setAccess] = useState('checking');
  const [tab, setTab] = useState('enquiries');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [enquiries, setEnquiries] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [notes, setNotes] = useState('');
  const identity = useRef(null);
  const busyRef = useRef(false);
  busyRef.current = busy;
  useEffect(() => {
    if (!editor && !selected) return;
    const previous = document.activeElement;
    const dialog = document.querySelector('.admin-dialog');
    const getControls = () => [...dialog.querySelectorAll('button:not(:disabled),a[href],input,select,textarea')];
    const frame = requestAnimationFrame(() => getControls()[0]?.focus());
    const keyboard = event => {
      if (event.key === 'Escape' && !busyRef.current) { setEditor(null); setSelected(null); }
      if (event.key !== 'Tab') return;
      const controls = getControls();
      if (!controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keyboard);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', keyboard); if (previous?.isConnected) previous.focus(); };
  }, [Boolean(editor), Boolean(selected)]);

  useEffect(() => {
    let cancelled = false;
    const check = async session => {
      if (cancelled || (session && identity.current === session.user.id)) return;
      identity.current = session?.user.id || null;
      setSession(session); setError(''); setEnquiries([]); setApartments([]); setSelected(null); setEditor(null);
      if (!session) { setAccess('signed-out'); return; }
      setAccess('checking');
      const { data, error } = await supabase.from('website_admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
      if (!cancelled) { setAccess(!error && data ? 'allowed' : 'denied'); if (error) setError(messageOf(error)); }
    };
    supabase.auth.getSession().then(({ data, error }) => { if (!cancelled) { if (error) { setError(messageOf(error)); setAccess('signed-out'); } else check(data.session); } });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => { if (event !== 'TOKEN_REFRESHED') setTimeout(() => check(session), 0); });
    return () => { cancelled = true; subscription.unsubscribe(); };
  }, []);

  async function refresh() {
    setLoading(true); setError('');
    const results = await Promise.all([
      supabase.from('website_enquiries').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('website_apartments').select('*').order('created_at', { ascending: false }),
    ]);
    const failure = results.find(result => result.error);
    if (failure) setError(messageOf(failure.error));
    else { setEnquiries(results[0].data); setApartments(results[1].data); }
    setLoading(false);
  }
  useEffect(() => { if (access === 'allowed') refresh(); }, [access]);

  async function login(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      setPassword('');
    } catch (error) { setError(messageOf(error)); } finally { setBusy(false); }
  }
  async function signOut() {
    setEnquiries([]); setApartments([]); setSelected(null); setEditor(null); setAccess('signed-out');
    const { error } = await supabase.auth.signOut(); if (error) setError(messageOf(error));
  }
  async function updateEnquiry(item, change) {
    setBusy(true); setError(''); setNotice('');
    try {
      const { data, error } = await supabase.from('website_enquiries').update(change).eq('id', item.id).select().single();
      if (error) throw error;
      setEnquiries(list => list.map(entry => entry.id === data.id ? data : entry));
      setSelected(data); setNotice('Enquiry updated.');
    } catch (error) { setError(messageOf(error)); } finally { setBusy(false); }
  }
  function openEnquiry(item) { setSelected(item); setNotes(item.notes); setNotice(''); }
  function editApartment(item = null) { setEditor(item ? { ...item, price: item.price ?? '' } : { ...emptyApartment }); setPhoto(null); setNotice(''); setError(''); }
  function changeField(event) { const { name, value, type, checked } = event.target; setEditor(item => ({ ...item, [name]: type === 'checkbox' ? checked : value })); }
  async function saveApartment(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    let uploadedPath;
    try {
      let image = editor.image.trim();
      if (image && !image.startsWith('/homepage/assets/')) { const url = new URL(image); if (url.protocol !== 'https:') throw new Error('Use an HTTPS photo URL.'); }
      if (photo) {
        const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };
        if (!extensions[photo.type] || photo.size > 5 * 1024 * 1024) throw new Error('Choose a JPG, PNG, WebP or AVIF image under 5 MB.');
        const path = `${crypto.randomUUID()}.${extensions[photo.type]}`;
        const { error } = await supabase.storage.from('website-apartments').upload(path, photo, { contentType: photo.type, upsert: false });
        if (error) throw error;
        uploadedPath = path;
        image = supabase.storage.from('website-apartments').getPublicUrl(path).data.publicUrl;
      }
      if (!image && !editor.id) throw new Error('Upload a photo or provide a photo URL for the apartment.');
      const values = {
        name: editor.name.trim(), description: editor.description.trim(), location: editor.location.trim(),
        bedrooms: Number(editor.bedrooms), bathrooms: Number(editor.bathrooms), area: Number(editor.area),
        stay: editor.stay, price: editor.price === '' ? null : Number(editor.price), image,
        tile: editor.tile || 0, published: editor.published, catalog_visible: editor.catalog_visible,
      };
      const id = editor.id || `apartment-${crypto.randomUUID()}`;
      const request = editor.id ? supabase.from('website_apartments').update(values).eq('id', id) : supabase.from('website_apartments').insert({ id, ...values });
      const { data, error } = await request.select().single();
      if (error) throw error;
      setApartments(items => [data, ...items.filter(item => item.id !== data.id)]);
      setEditor(null); setPhoto(null); setNotice(data.published ? 'Apartment published. It is now available on the website.' : 'Draft saved. It is hidden from the public website.');
    } catch (error) {
      if (uploadedPath) await supabase.storage.from('website-apartments').remove([uploadedPath]);
      setError(messageOf(error));
    } finally { setBusy(false); }
  }
  async function togglePublished(item) {
    setBusy(true); setError('');
    const { data, error } = await supabase.from('website_apartments').update({ published: !item.published }).eq('id', item.id).select().single();
    if (error) setError(messageOf(error));
    else { setApartments(items => items.map(record => record.id === data.id ? data : record)); setNotice(data.published ? 'Apartment published.' : 'Apartment hidden from the website.'); }
    setBusy(false);
  }

  if (access !== 'allowed') return <main className="admin-login">
    <a className="admin-brand" href="/">rem<span>Website management</span></a>
    <section className="login-card">
      <p className="eyebrow">PRIVATE WORKSPACE</p><h1>Welcome back.</h1><p className="muted">Manage your enquiries and properties in one place.</p>
      {access === 'checking' ? <p role="status">Checking your access…</p> : access === 'denied' ? <><p role="alert">This account does not have website admin access.</p><button onClick={signOut}>Sign out</button></> : <form onSubmit={login}>
        <label>Email<input type="email" name="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span>↗</span></button>
      </form>}
      {error && <p className="error" role="alert">{error}</p>}
      <a className="back-link" href="/">← Back to website</a>
    </section><p className="login-foot">REM · A little more comfortable.</p>
  </main>;

  const active = enquiries.filter(item => item.status === 'new').length;
  const visibleEnquiries = enquiries.filter(item => (filter === 'all' || item.status === filter) && `${item.name} ${item.email} ${item.message}`.toLowerCase().includes(search.toLowerCase()));
  const visibleApartments = apartments.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/">rem<span>Website management</span></a>
      <p className="eyebrow">YOUR WORKSPACE</p>
      <nav aria-label="Admin sections"><button className={tab === 'enquiries' ? 'active' : ''} onClick={() => { setTab('enquiries'); setSearch(''); }}>Enquiries <span>{active}</span></button><button className={tab === 'apartments' ? 'active' : ''} onClick={() => { setTab('apartments'); setSearch(''); }}>Apartments <span>{apartments.length}</span></button></nav>
      <div className="sidebar-bottom"><a href="/" target="_blank" rel="noreferrer">View website ↗</a><p>{session?.user.email}</p><button className="quiet" onClick={signOut}>Sign out</button></div>
    </aside>
    <main className="admin-main">
      <header className="admin-heading"><div><p className="eyebrow">REM / {tab === 'enquiries' ? 'INBOX' : 'PROPERTIES'}</p><h1>{tab === 'enquiries' ? 'A conversation starts here.' : 'Make room for what’s next.'}</h1><p className="muted">{tab === 'enquiries' ? 'Every message from your contact form, ready to follow up.' : 'Add properties, refine the details, and publish when you’re ready.'}</p></div><button className={tab === 'apartments' ? '' : 'secondary'} onClick={() => tab === 'apartments' ? editApartment() : refresh()} disabled={loading}>{tab === 'apartments' ? '+ Add apartment' : loading ? 'Refreshing…' : 'Refresh inbox'}</button></header>
      <section className="admin-stats" aria-label="Overview"><div><span>New enquiries</span><strong>{active.toString().padStart(2, '0')}</strong></div><div><span>Published apartments</span><strong>{apartments.filter(item => item.published).length.toString().padStart(2, '0')}</strong></div><div><span>Drafts</span><strong>{apartments.filter(item => !item.published).length.toString().padStart(2, '0')}</strong></div></section>
      {error && <p className="error" role="alert">{error}</p>}{notice && <p className="success" role="status">{notice}</p>}
      <section className="admin-panel">
        <div className="panel-toolbar"><h2>{tab === 'enquiries' ? 'Contact enquiries' : 'Your apartments'}</h2><div><input aria-label="Search" type="search" placeholder={tab === 'enquiries' ? 'Search messages…' : 'Search apartments…'} value={search} onChange={e => setSearch(e.target.value)} />{tab === 'enquiries' && <select aria-label="Filter enquiry status" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option>{statuses.map(status => <option key={status}>{status}</option>)}</select>}</div></div>
        {loading ? <p className="empty" role="status">Loading your workspace…</p> : tab === 'enquiries' ? <div className="enquiry-list">{visibleEnquiries.length === 0 ? <p className="empty">No enquiries here yet. New contact messages will appear here.</p> : visibleEnquiries.map(item => <button className="enquiry-row" key={item.id} onClick={() => openEnquiry(item)}><span className="enquiry-avatar">{item.name.slice(0, 1).toUpperCase()}</span><span className="enquiry-person"><strong>{item.name}</strong><span>{item.email}</span></span><span className="enquiry-excerpt">{item.message}</span><span className={`badge ${item.status}`}>{item.status}</span><time>{date(item.created_at)}</time><span>↗</span></button>)}</div> : <div className="admin-apartments">{visibleApartments.length === 0 ? <p className="empty">No apartments match. Add your first apartment above.</p> : visibleApartments.map(item => <article key={item.id} className="admin-apt"><Thumbnail apartment={item} /><div><span className={`badge ${item.published ? 'published' : 'draft'}`}>{item.published ? 'Published' : 'Draft'}</span><h3>{item.name}</h3><p>{item.location}</p><p>{item.bedrooms} beds · {item.bathrooms} baths · {item.area} m²</p><div className="apt-actions"><button className="secondary" onClick={() => editApartment(item)}>Edit</button><button className="quiet" disabled={busy} onClick={() => togglePublished(item)}>{item.published ? 'Unpublish' : 'Publish'}</button>{item.published && <a target="_blank" rel="noreferrer" href={`/property.html?apartment=${encodeURIComponent(item.id)}`}>View ↗</a>}</div></div></article>)}</div>}
      </section>
    </main>
    {selected && <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setSelected(null); }}><section className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="enquiry-title"><button className="dialog-close" aria-label="Close enquiry" onClick={() => setSelected(null)}>×</button><p className="eyebrow">CONTACT ENQUIRY · {date(selected.created_at)}</p><h2 id="enquiry-title">{selected.name}</h2><a href={`mailto:${selected.email}`}>{selected.email}</a><p className="enquiry-message">{selected.message}</p><div className="dialog-fields"><label>Status<select aria-label="Status" value={selected.status} disabled={busy} onChange={e => updateEnquiry(selected, { status: e.target.value })}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label><label>Private notes<textarea maxLength={5000} rows={4} value={notes} onChange={e => setNotes(e.target.value)} /></label></div><button disabled={busy} onClick={() => updateEnquiry(selected, { notes })}>{busy ? 'Saving…' : 'Save notes'}</button>{error && <p role="alert" className="error">{error}</p>}</section></div>}
    {editor && <div className="modal-backdrop"><section className="admin-dialog apartment-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title"><button className="dialog-close" aria-label="Close editor" disabled={busy} onClick={() => setEditor(null)}>×</button><p className="eyebrow">PROPERTY DETAILS</p><h2 id="editor-title">{editor.id ? 'Edit apartment' : 'Add an apartment'}</h2><form onSubmit={saveApartment}>
      <label>Apartment name<input name="name" maxLength={160} required value={editor.name} onChange={changeField} /></label>
      <label>Location<input name="location" maxLength={200} required value={editor.location} onChange={changeField} /></label>
      <div className="form-grid"><label>Bedrooms<input name="bedrooms" type="number" min="1" max="20" required value={editor.bedrooms} onChange={changeField} /></label><label>Bathrooms<input name="bathrooms" type="number" min="1" max="20" required value={editor.bathrooms} onChange={changeField} /></label><label>Area (m²)<input name="area" type="number" step="0.01" min="1" max="100000" required value={editor.area} onChange={changeField} /></label><label>Category<select aria-label="Category" name="stay" value={editor.stay} onChange={changeField}>{Object.entries(category).map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label><label>Price (EUR, optional)<input name="price" type="number" min="0" step="0.01" max="1000000000" value={editor.price} onChange={changeField} /></label></div>
      <label>Description<textarea name="description" rows={4} maxLength={6000} required value={editor.description} onChange={changeField} /></label>
      <label>Photo URL<input name="image" placeholder="https://…" value={editor.image} onChange={changeField} /></label><label>Or upload a photo<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e => setPhoto(e.target.files[0] || null)} /><span className="field-help">JPG, PNG, WebP or AVIF · up to 5 MB</span></label>
      <label className="check"><input type="checkbox" name="catalog_visible" checked={editor.catalog_visible} onChange={changeField} />Include in property catalogue</label><label className="check"><input type="checkbox" name="published" checked={editor.published} onChange={changeField} />Publish on the website</label>
      {error && <p className="error" role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Saving…' : editor.published ? 'Save and publish' : 'Save draft'}</button>
    </form></section></div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<Admin />);
