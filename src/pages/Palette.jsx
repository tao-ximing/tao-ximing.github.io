import { useEffect, useState } from "react";
import {
  CHECKS,
  DEFAULT_PALETTE,
  PRESETS,
  TOKENS,
  applyPalette,
  contrast,
  cssExport,
  loadSavedPalette,
  savePalette,
} from "../theme.js";
import { to } from "../shared/site.js";

const same = (a, b) => TOKENS.every(([k]) => a[k].toLowerCase() === b[k].toLowerCase());

export default function Palette() {
  // Server render and first client render use the default; the saved palette
  // (already painted by the inline script in index.html) arrives in an effect.
  const [v, setV] = useState(DEFAULT_PALETTE);
  useEffect(() => {
    const saved = loadSavedPalette();
    if (saved) setV(saved);
  }, []);

  const set = (next) => {
    setV(next);
    applyPalette(next);
    savePalette(same(next, DEFAULT_PALETTE) ? null : next);
  };

  return (
    <div className="palette-page">
      <h1 tabIndex={-1}>Palette console</h1>
      <p className="lede">
        Recolour the whole site. Your choice is saved in this browser only. Pick a preset or tune each colour, then go{" "}
        <a href={to("")}>back home</a> to see it.
      </p>

      <section style={{ marginTop: 24 }} aria-labelledby="presets-title">
        <h2 id="presets-title" className="label">
          PRESETS
        </h2>
        <div className="presets">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className="preset" aria-pressed={same(p.v, v)} onClick={() => set(p.v)}>
              <span className="sw" aria-hidden="true">
                {["bg", "ink", "accent", "signal", "danger", "line"].map((k) => (
                  <i key={k} style={{ background: p.v[k] }} />
                ))}
              </span>
              <b>{p.label}</b>
              <small>{p.note}</small>
            </button>
          ))}
        </div>
      </section>

      <div className="palette-cols">
        <section className="card" style={{ flex: "2 1 480px", minWidth: 0 }} aria-labelledby="tokens-title">
          <h2 id="tokens-title" className="label">
            TOKENS
          </h2>
          <div className="tokens">
            {TOKENS.map(([key, label, role]) => (
              <label key={key} className="token-row">
                <input type="color" value={v[key]} onChange={(e) => set({ ...v, [key]: e.target.value })} />
                <span>
                  <b>{label}</b> <code>{v[key]}</code>
                  <small>{role}</small>
                </span>
              </label>
            ))}
          </div>
          <button type="button" className="btn" style={{ marginTop: 16 }} onClick={() => set(DEFAULT_PALETTE)}>
            Reset to default
          </button>
        </section>

        <div style={{ flex: "1 1 300px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
          <section className="card" aria-labelledby="checks-title">
            <h2 id="checks-title" className="label">
              CONTRAST (WCAG)
            </h2>
            <ul className="checks">
              {CHECKS.map(([label, fg, bg]) => {
                const ratio = contrast(v[fg], v[bg]);
                const ok = ratio >= 4.5;
                return (
                  <li key={label}>
                    <span>
                      <span className="sample" style={{ color: v[fg], background: v[bg] }}>
                        Aa
                      </span>{" "}
                      {label}
                    </span>
                    <span className={ok ? "pass" : "fail"}>
                      {ratio.toFixed(1)} {ok ? "AA" : "FAIL"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="card" aria-labelledby="css-title">
            <h2 id="css-title" className="label">
              EXPORT CSS
            </h2>
            <pre className="css-out">{cssExport(v)}</pre>
          </section>
        </div>
      </div>
    </div>
  );
}
