import { templates } from './templates.js'

const filled = (s) => s.text?.trim() || s.items?.some((i) => Object.values(i).some((v) => v.trim()))

function Section({ s, t }) {
  const heading = { rule: { borderBottom: `1px solid ${t.color}` }, fill: { background: '#eef2f7', padding: '2px 6px' }, bar: { borderLeft: `4px solid ${t.color}`, paddingLeft: 8 }, plain: {} }[t.head]
  return (
    <section style={{ marginTop: 14 }}>
      <h3 style={{ ...heading, color: t.color, fontSize: 14, fontWeight: 700, marginBottom: 6, breakAfter: 'avoid' }}>{s.title}</h3>
      {s.text && (s.type === 'achievements'
        ? <ul style={{ listStyle: 'disc', paddingLeft: 18 }}>{s.text.split('\n').filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}</ul>
        : <p style={{ whiteSpace: 'pre-line' }}>{s.text}</p>)}
      {s.items?.map((i, n) => (
        <div key={n} style={{ marginBottom: 7, breakInside: 'avoid' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><b>{i.title}</b><span style={{ flexShrink: 0 }}>{i.date}</span></div>
          {i.sub && <div style={{ fontStyle: 'italic' }}>{i.sub}</div>}
          {i.text && <p style={{ whiteSpace: 'pre-line' }}>{i.text}</p>}
        </div>
      ))}
    </section>
  )
}

export default function ResumeSheet({ data, id }) {
  const t = templates.find((x) => x.id === data.template) || templates[0]
  const rank = (s) => { const n = t.first?.indexOf(s.type) ?? -1; return n < 0 ? 99 : n }
  const all = data.sections.filter(filled).sort((a, b) => rank(a) - rank(b))
  const side = all.filter((s) => t.side?.includes(s.type))
  const main = all.filter((s) => !side.includes(s))
  const band = t.header === 'band'
  const list = (items) => items.map((s) => <Section key={s.id} s={s} t={t} />)
  return (
    <article id={id} style={{ fontFamily: t.font, fontSize: 12.5, lineHeight: 1.45, color: '#1f2937', background: '#fff', overflowWrap: 'anywhere' }}>
      <header style={{ textAlign: t.header === 'center' ? 'center' : 'left', ...(band ? { background: t.color, color: '#fff', padding: 16 } : { borderBottom: `2px solid ${t.color}`, paddingBottom: 8 }) }}>
        <h2 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.15, color: band ? '#fff' : t.color }}>{data.name}</h2>
        {data.targetRole && <p style={{ fontWeight: 700 }}>{data.targetRole}</p>}
        <p>{[data.email, data.phone, data.location, data.linkedin, data.github].filter(Boolean).join(' | ')}</p>
      </header>
      {side.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}><div>{list(main)}</div><div>{list(side)}</div></div>
      ) : list(main)}
    </article>
  )
}
