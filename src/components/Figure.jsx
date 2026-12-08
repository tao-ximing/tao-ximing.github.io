import { Fragment } from "react";

// "At a glance" diagrams. Each kind is a small, fixed shape filled from the
// project JSON; tones name palette tokens (accent, signal, danger, ink, line…).
const tone = (t) => `var(--${t || "ink"})`;
const onTone = (t) => (t === "accent" || t === "signal" || t === "danger" || t === "ink" ? `var(--on-${t})` : "var(--ink)");

const ArrowDown = () => (
  <svg className="arrow-down" aria-hidden="true" width="12" height="24" viewBox="0 0 12 24">
    <path d="M6 0 V20 M1 15 L6 21 L11 15" fill="none" stroke="var(--ink)" strokeWidth="2" />
  </svg>
);

const ArrowRight = () => (
  <svg aria-hidden="true" width="22" height="12" viewBox="0 0 22 12" style={{ flex: "none" }}>
    <path d="M0 6 H18 M13 1 L19 6 L13 11" fill="none" stroke="var(--ink)" strokeWidth="2" />
  </svg>
);

function Body({ f }) {
  switch (f.kind) {
    case "stack":
      return (
        <>
          <div className="stack-bar">
            {f.segs.map((g) => (
              <div key={g.label} style={{ flex: `${g.v} 0 0`, background: tone(g.tone), color: onTone(g.tone) }}>
                {g.v >= 12 ? `${g.v}%` : ""}
              </div>
            ))}
          </div>
          <div className="legend">
            {f.segs.map((g) => (
              <div key={g.label}>
                <i style={{ background: tone(g.tone) }} />
                <b>{g.v}%</b>
                <span>{g.label}</span>
              </div>
            ))}
          </div>
        </>
      );
    case "funnel":
      return (
        <div className="funnel">
          {f.steps.map((r, k) => (
            <Fragment key={r.label}>
              {k > 0 && <ArrowDown />}
              <div className="funnel-row">
                <div className="barwrap">
                  <div className="bar" style={{ width: `${r.w}%`, background: tone(r.tone), color: onTone(r.tone) }}>
                    {r.n}
                  </div>
                </div>
                <span>{r.label}</span>
              </div>
            </Fragment>
          ))}
        </div>
      );
    case "split":
      return (
        <div className="split">
          {f.cols.map((col) => (
            <div key={col.title} style={{ borderColor: tone(col.tone) }}>
              <b style={{ color: tone(col.tone) }}>{col.title}</b>
              {col.items.map((it) => (
                <span key={it}>{it}</span>
              ))}
            </div>
          ))}
        </div>
      );
    case "branch":
      return (
        <>
          <div className="branch-from">{f.from}</div>
          <ArrowDown />
          <div className="branch-outs" style={{ gridTemplateColumns: `repeat(${f.outs.length}, minmax(0, 1fr))` }}>
            {f.outs.map((o) => (
              <div key={o.k} style={{ borderColor: tone(o.tone) }}>
                <b>{o.k}</b>
                <span>{o.v}</span>
              </div>
            ))}
          </div>
        </>
      );
    case "states":
      return (
        <div className="states">
          {f.states.map((st, k) => (
            <Fragment key={st.k}>
              {k > 0 && <ArrowRight />}
              <div style={{ borderColor: tone(st.tone) }}>
                <b>{st.k}</b>
                {st.v && <span>{st.v}</span>}
              </div>
            </Fragment>
          ))}
        </div>
      );
    case "eq":
      return (
        <div className="equation">
          {f.terms.map((t, k) => (
            <Fragment key={t.label}>
              {k > 0 && <span className="op">{t.op}</span>}
              <div
                className="term"
                style={{
                  borderColor: tone(t.tone),
                  background: t.result ? tone(t.tone) : "var(--panel)",
                  color: t.result ? onTone(t.tone) : "var(--ink)",
                  fontWeight: t.result ? 700 : 400,
                }}
              >
                {t.label}
              </div>
            </Fragment>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export default function Figure({ f }) {
  return (
    <figure className="fig" role="img" aria-label={f.aria || f.title}>
      <figcaption>{f.title}</figcaption>
      <Body f={f} />
    </figure>
  );
}
