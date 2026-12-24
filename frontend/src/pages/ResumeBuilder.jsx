import { useEffect, useState } from 'react'
import { card } from '../components/Dashboard.jsx'
import Field, { button } from '../components/Field.jsx'
import { checkResume } from '../resume/check.js'
import ResumeSheet from '../resume/ResumeSheet.jsx'
import { kinds, sampleResume, templates, textKinds } from '../resume/templates.js'
import { request } from '../services/api.js'

const split = (t) => t.split(',').map((s) => s.trim()).filter(Boolean)
const unique = (list) => [...new Map(list.map((s) => [s.toLowerCase(), s])).values()]
const area = 'mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 font-normal'

function makeSummary(user, projects, skills, role) {
  const d = user.details || {}
  const who = [d.course && `${d.course} student`, d.college && `at ${d.college}`].filter(Boolean).join(' ') || 'Student'
  const parts = [`${who}${user.profile.cgpa != null ? ` with a CGPA of ${user.profile.cgpa}` : ''}.`]
  if (skills.length) parts.push(`Skilled in ${skills.slice(0, 6).join(', ')}.`)
  if (projects.length) parts.push(`Built ${projects.length} project${projects.length > 1 ? 's' : ''}, including ${projects[0].title}.`)
  parts.push(role ? `Looking for a ${role} role where I can apply my skills and keep learning.` : 'Looking for an opportunity to apply my skills and keep learning.')
  return parts.join(' ')
}

const blank = () => ({ title: '', sub: '', date: '', text: '' })
const make = (type, extra) => ({ id: `${type}-${Math.random().toString(36).slice(2, 8)}`, type, title: kinds[type], text: '', items: textKinds.includes(type) ? [] : [blank()], ...extra })

function starter(user, saved, projects, certs) {
  const d = user.details || {}
  const cgpa = user.profile?.cgpa
  const education = [
    d.course && { ...blank(), title: d.course, sub: [d.college, cgpa != null && `CGPA ${cgpa}`].filter(Boolean).join(', '), date: d.semester ? `Semester ${d.semester}` : '' },
    d.gradCourse && { ...blank(), title: d.gradCourse, sub: d.gradSubjects || '' },
    d.twelfthPercent != null && { ...blank(), title: 'Class 12', sub: `${d.twelfthPercent}% ${d.twelfthSubjects || ''}` },
    d.tenthPercent != null && { ...blank(), title: 'Class 10', sub: `${d.tenthPercent}%` },
  ].filter(Boolean)
  const skills = unique([...split(saved.skills || ''), ...projects.flatMap((p) => split(p.tech || ''))])
  return [
    make('summary', { text: saved.summary || '' }),
    make('education', education.length ? { items: education } : {}),
    make('experience'), make('internships'),
    make('skills', { text: skills.join(', ') }),
    make('projects', projects.length ? { items: projects.map((p) => ({ ...blank(), title: p.title, sub: p.tech || '', text: [p.description, p.github].filter(Boolean).join('\n') })) } : {}),
    make('certifications', certs.length ? { items: certs.map((c) => ({ ...blank(), title: c.name })) } : {}),
    make('achievements', { text: saved.achievements || '' }),
    make('languages'),
  ]
}

export default function ResumeBuilder({ user, onChange }) {
  const saved = user.resume || {}
  const [data, setData] = useState(null)
  const [projects, setProjects] = useState([])
  const [certs, setCerts] = useState([])
  const [tab, setTab] = useState(saved.template ? 'edit' : 'templates')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const init = (p, c) => setData({
      template: saved.template || 'modern', name: saved.name || user.name, email: saved.email || user.email,
      phone: saved.phone || user.phone || '', location: saved.location || '', github: saved.github || '',
      linkedin: saved.linkedin || '', targetRole: saved.targetRole ?? user.careerGoal ?? '',
      sections: saved.sections ?? starter(user, saved, p, c),
    })
    request('/portfolio')
      .then((x) => { setProjects(x.projects); setCerts(x.certificates); init(x.projects, x.certificates) })
      .catch(() => { init([], []); setMessage('Projects and certificates could not be loaded. Reload the page before saving to include them.') })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return <p className={card} role="status">Loading your resume…</p>

  const change = (patch) => { setData((d) => ({ ...d, ...patch })); setMessage('Unsaved changes') }
  const sections = data.sections
  const edit = (id, patch) => change({ sections: sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
  const text = (type) => sections.find((s) => s.type === type)?.text || ''
  const move = (i, step) => { const next = [...sections]; [next[i], next[i + step]] = [next[i + step], next[i]]; change({ sections: next }) }

  const report = checkResume(data)

  // Adds profile projects and certificates that are not in the resume yet; never overwrites edits.
  function sync() {
    const fresh = starter(user, {}, projects, certs)
    let added = 0
    const next = sections.map((s) => {
      if (!['projects', 'certifications'].includes(s.type)) return s
      const have = new Set(s.items.map((i) => i.title.trim().toLowerCase()))
      const extra = (fresh.find((f) => f.type === s.type)?.items || []).filter((i) => i.title && !have.has(i.title.trim().toLowerCase()))
      const items = [...s.items.filter((i) => Object.values(i).some((v) => v.trim())), ...extra].slice(0, 12)
      added += extra.length
      return extra.length ? { ...s, items } : s
    })
    if (added) change({ sections: next })
    else setMessage('No new projects or certificates to add to your existing sections')
  }

  function addSkill(skill) {
    const found = sections.find((s) => s.type === 'skills')
    if (found) edit(found.id, { text: unique([...split(found.text), skill]).join(', ') })
    else change({ sections: [...sections, make('skills', { text: skill })] })
  }

  async function save() {
    setBusy(true)
    try {
      onChange(await request('/resume', 'PUT', { ...data, summary: text('summary'), skills: text('skills'), achievements: text('achievements') }))
      setMessage('Saved')
    } catch (err) { setMessage(err.message) }
    setBusy(false)
  }

  function writeSummary() {
    const value = makeSummary(user, projects, split(text('skills')), data.targetRole)
    const found = sections.find((s) => s.type === 'summary')
    if (found) edit(found.id, { text: value })
    else change({ sections: [make('summary', { text: value }), ...sections] })
  }

  const input = (key, label, type = 'text') => <Field label={label} name={key} type={type} value={data[key]} onChange={(e) => change({ [key]: e.target.value })} />

  return (
    <section id="resume-builder" className="space-y-4">
      <div className="no-print flex flex-wrap items-center gap-3">
        <button className="secondary" aria-pressed={tab === 'templates'} onClick={() => setTab('templates')}>Choose template</button>
        <button className="secondary" aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}>Edit resume</button>
        <button className={button} disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save resume'}</button>
        <button className={button} onClick={() => { const old = document.title; document.title = `${data.name} Resume`; window.print(); document.title = old }}>Download PDF</button>
        <span aria-live="polite" className="text-sm">{message}</span>
      </div>

      {tab === 'templates' ? (
        <div className="no-print grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <p className="col-span-full text-sm text-slate-600">Previews use sample content. Your details stay the same when you switch.</p>
          {templates.map((t) => (
            <button key={t.id} aria-pressed={data.template === t.id} onClick={() => { change({ template: t.id }); setTab('edit') }}
              className={`rounded-2xl border-2 bg-white p-3 text-left ${data.template === t.id ? 'border-violet-600' : 'border-slate-200 hover:border-violet-300'}`}>
              <div aria-hidden="true" className="h-64 overflow-hidden rounded-lg bg-slate-50">
                <div style={{ width: 620, padding: 24, zoom: 0.42 }}><ResumeSheet data={{ ...sampleResume, template: t.id }} /></div>
              </div>
              <b className="mt-2 block">{t.name}</b><span className="text-sm text-slate-600">{t.note}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <div className="no-print space-y-3">
            <div className={`${card} space-y-3`}>
              <h2 className="text-xl font-bold">Personal information</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {input('name', 'Full name')}{input('targetRole', 'Target role')}{input('email', 'Email', 'email')}{input('phone', 'Phone', 'tel')}
                {input('location', 'City')}{input('linkedin', 'LinkedIn link', 'url')}{input('github', 'GitHub link', 'url')}
              </div>
              <button className="text-link" onClick={writeSummary}>Write a summary from my profile</button>{' '}
              <button className="text-link" onClick={sync}>Add new projects and certificates</button>
            </div>
            <div className={`${card} space-y-2`}>
              <h2 className="text-xl font-bold">Resume check: {report.percent}% complete</h2>
              <progress className="w-full" max="100" value={report.percent} aria-label="Resume completeness" />
              <ul className="list-disc pl-5 text-sm">{report.tips.map((t) => <li key={t}>{t}</li>)}</ul>
              {report.skills.length > 0 && <p className="text-sm">Common skills for this role. Add only the ones you know: {report.skills.map((k) => <button key={k} className="secondary m-1" onClick={() => addSkill(k)}>+ {k}</button>)}</p>}
              <p className="text-xs text-slate-600">This checks completeness and basic formatting. It is not an ATS score or a promise of selection.</p>
            </div>
            {sections.map((s, i) => (
              <details key={s.id} className={card}>
                <summary className="cursor-pointer font-bold">{s.title || 'Untitled section'}</summary>
                <div className="mt-3 space-y-3">
                  <Field label="Section heading" name={`${s.id}-title`} value={s.title} onChange={(e) => edit(s.id, { title: e.target.value })} />
                  {textKinds.includes(s.type) ? (
                    <textarea aria-label={s.title} rows={4} maxLength={1500} className={area} value={s.text} onChange={(e) => edit(s.id, { text: e.target.value })} />
                  ) : (
                    <>
                      {s.items.map((item, n) => {
                        const set = (key) => (e) => edit(s.id, { items: s.items.map((x, m) => (m === n ? { ...x, [key]: e.target.value } : x)) })
                        return (
                          <fieldset key={n} className="space-y-2 rounded-xl border border-slate-200 p-3">
                            {[['title', 'Title or degree'], ['sub', 'Organisation or details'], ['date', 'Dates']].map(([k, l]) => <input key={k} aria-label={l} placeholder={l} maxLength={160} className={area} value={item[k]} onChange={set(k)} />)}
                            <textarea aria-label="Description" placeholder="Description" rows={3} maxLength={800} className={area} value={item.text} onChange={set('text')} />
                            <button className="text-sm font-bold text-rose-700" onClick={() => edit(s.id, { items: s.items.filter((_, m) => m !== n) })}>Delete entry</button>
                          </fieldset>
                        )
                      })}
                      {s.items.length < 12 && <button className="secondary" onClick={() => edit(s.id, { items: [...s.items, blank()] })}>Add entry</button>}
                    </>
                  )}
                  <div className="flex flex-wrap gap-4 text-sm font-bold">
                    <button disabled={i === 0} onClick={() => move(i, -1)}>Move up</button>
                    <button disabled={i === sections.length - 1} onClick={() => move(i, 1)}>Move down</button>
                    <button className="text-rose-700" onClick={() => window.confirm(`Delete ${s.title}?`) && change({ sections: sections.filter((x) => x.id !== s.id) })}>Delete section</button>
                  </div>
                </div>
              </details>
            ))}
            {sections.length < 16 && (
              <select aria-label="Add a section" className={area} value="" onChange={(e) => e.target.value && change({ sections: [...sections, make(e.target.value)] })}>
                <option value="">Add a section…</option>
                {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            )}
          </div>
          <div className="resume-frame overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 xl:sticky xl:top-4 xl:max-h-[90vh] xl:overflow-y-auto">
            <ResumeSheet id="resume" data={data} />
          </div>
        </div>
      )}
    </section>
  )
}
