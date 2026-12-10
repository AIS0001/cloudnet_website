/** Tick the products a customer is interested in, plus free-text lines for anything else. */
export default function InterestPicker({ products, refs, custom, onChange }) {
  const toggle = (ref) => onChange(refs.includes(ref) ? refs.filter((r) => r !== ref) : [...refs, ref], custom);
  return (
    <>
      <div className="checks">
        {products.map((p) => (
          <label className="check" key={p.ref}>
            <input type="checkbox" checked={refs.includes(p.ref)} onChange={() => toggle(p.ref)} />
            {p.title}
          </label>
        ))}
      </div>
      <label>Anything else <small>One item per line</small>
        <textarea value={custom} onChange={(e) => onChange(refs, e.target.value)} placeholder="e.g. Cash drawer, on-site training" />
      </label>
    </>
  );
}
