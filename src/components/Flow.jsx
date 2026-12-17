import { useEffect, useMemo, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../a11y.js";

// One case = a token travelling node to node. The whole picture at any moment
// is a pure function of (case, tick), so pause, replay and reduced motion are
// just different ways of choosing the tick.
const TICK_MS = 50;
const TRAVEL = 18;
const PER_LINE = 10;
const HOLD = 48;
const NARROW = 760;
const INBOX_W = 200;
const GAP = 16;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// A wire is a chain of cubic segments, each [p0, c1, c2, p3]; most wires have one.
const cubic = (p, t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]);
};
const bezier = (segs, t) => {
  const lens = segs.map((p) => Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]) || 1);
  let d = t * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i++) {
    if (d <= lens[i] || i === segs.length - 1) return cubic(segs[i], Math.min(1, d / lens[i]));
    d -= lens[i];
  }
};
const pathD = (segs) => `M${segs[0][0].join(" ")}` + segs.map((p) => ` C${p[1].join(" ")} ${p[2].join(" ")} ${p[3].join(" ")}`).join("");

function timeline(cs) {
  const events = [];
  let t = 0;
  cs.steps.forEach((step, i) => {
    events.push({ type: "go", from: i ? cs.steps[i - 1].n : null, to: step.n, label: step.token, tone: step.tone, t0: t, t1: t + TRAVEL });
    t += TRAVEL;
    const work = Math.max(1, step.lines.length) * PER_LINE;
    events.push({ type: "work", n: step.n, lines: step.lines, end: step.end, t0: t, t1: t + work });
    t += work;
  });
  return { events, total: t };
}

/** Node boxes for the current width: columns left→right, or bands top→bottom on narrow screens. */
function layout(cols, width) {
  const narrow = width < NARROW;
  const nodeH = narrow ? 112 : 124;
  const pos = {};
  let W;
  let H;
  if (!narrow) {
    W = Math.max(520, width - INBOX_W - GAP);
    const colW = W / cols.length;
    const nodeW = Math.min(190, colW - 40);
    H = Math.max(...cols.map((c) => c.length)) * (nodeH + 28) + 8;
    cols.forEach((col, ci) =>
      col.forEach((id, ri) => {
        const cy = (H * (ri + 0.5)) / col.length;
        pos[id] = { x: Math.round(colW * ci + (colW - nodeW) / 2), y: Math.round(cy - nodeH / 2), w: Math.round(nodeW), h: nodeH };
      }),
    );
  } else {
    const bands = cols.flatMap((col) => Array.from({ length: Math.ceil(col.length / 2) }, (_, i) => col.slice(i * 2, i * 2 + 2)));
    W = Math.max(260, width);
    const bandH = nodeH + 52;
    H = bands.length * bandH + 8;
    bands.forEach((band, bi) => {
      const gap = 10;
      const nodeW = (W - gap * (band.length + 1)) / band.length;
      band.forEach((id, ri) => {
        pos[id] = { x: Math.round(gap + ri * (nodeW + gap)), y: Math.round(bi * bandH + 40), w: Math.round(nodeW), h: nodeH };
      });
    });
  }
  return { narrow, pos, W, H };
}

const LINE_MARK = { ok: "✓ ", bad: "✗ ", warn: "! ", info: "· " };
const LINE_COLOR = { ok: "var(--ink)", bad: "var(--danger)", warn: "var(--signal)", info: "var(--muted)" };
const STATE_MARK = { done: "✓", blocked: "✗", warn: "!", working: "…" };
const toneVar = (tone) => (tone === "signal" ? "var(--signal)" : tone === "danger" ? "var(--danger)" : "var(--accent)");
const onTone = (tone) => (tone === "signal" ? "var(--on-signal)" : tone === "danger" ? "var(--on-danger)" : "var(--on-accent)");

export default function Flow({ graph }) {
  const reduced = usePrefersReducedMotion();
  const [width, setWidth] = useState(1000);
  const [caseIndex, setCaseIndex] = useState(0);
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(true);
  const bodyRef = useRef(null);

  const cases = graph.cases;
  const tl = useMemo(() => timeline(cases[caseIndex]), [cases, caseIndex]);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return undefined;
    const measure = () => setWidth(Math.round(el.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reduced motion: no autoplay, and every pick jumps straight to the end.
  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      setTick(tl.total);
    }
  }, [reduced, tl.total]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      setTick((t) => {
        if (t < tl.total + HOLD) return t + 1;
        setCaseIndex((k) => (k + 1) % cases.length);
        return 0;
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [playing, tl.total, cases.length]);

  const pick = (k) => {
    setCaseIndex(k);
    setTick(reduced ? timeline(cases[k]).total : 0);
  };

  const { narrow, pos, W, H } = layout(graph.cols, width);
  const current = cases[caseIndex];
  const onPath = new Set(current.steps.map((s) => s.n));
  // Only wires the case actually travels, not every wire between two visited nodes.
  const travelled = new Set(current.steps.slice(1).map((s, i) => `${current.steps[i].n}>${s.n}`));
  const entryY = 32 + caseIndex * 72 + 32;

  const bend = (p0, p3) => {
    const m = (p0[0] + p3[0]) / 2;
    return [p0, [m, p0[1]], [m, p3[1]], p3];
  };
  // `via` names two stacked nodes in one column: the wire runs through the gap
  // between them, then straight across to `b`, so it skips past the columns in
  // between instead of cutting behind their boxes.
  const curve = (a, b, via) => {
    if (!narrow) {
      const p0 = a ? [a.x + a.w, a.y + a.h / 2] : [0, entryY];
      const p3 = [b.x, b.y + b.h / 2];
      if (!via) return [bend(p0, p3)];
      const [top, bottom] = via.map((id) => pos[id]);
      const gapY = (top.y + top.h + bottom.y) / 2;
      const g0 = [top.x, gapY];
      const g1 = [top.x + top.w, gapY];
      const turn = [g1[0] + (b.x - g1[0]) * 0.25, p3[1]];
      return [bend(p0, g0), bend(g0, g1), bend(g1, turn), bend(turn, p3)];
    }
    const p0 = a ? [a.x + a.w / 2, a.y + a.h] : [W / 2, 0];
    const p3 = [b.x + b.w / 2, b.y];
    const m = (p0[1] + p3[1]) / 2;
    return [[p0, [p0[0], m], [p3[0], m], p3]];
  };
  const edgeVia = Object.fromEntries(graph.edges.map(([a, b, opts]) => [`${a}>${b}`, opts?.via]));

  const nodeState = {};
  const nodeLines = {};
  const nodeBar = {};
  const hot = {};
  let token = null;
  let status = "";
  for (const e of tl.events) {
    if (tick < e.t0) continue;
    const p = Math.min(1, (tick - e.t0) / (e.t1 - e.t0));
    if (e.type === "go") {
      hot[`${e.from || "in"}>${e.to}`] = { p: ease(p), tone: e.tone };
      if (p < 1) {
        const [x, y] = bezier(curve(e.from ? pos[e.from] : null, pos[e.to], edgeVia[`${e.from}>${e.to}`]), ease(p));
        token = { x: Math.round(x), y: Math.round(y), label: e.label, tone: e.tone };
      }
    } else {
      const shown = p > 0 ? Math.min(e.lines.length, Math.floor(p * e.lines.length) + 1) : 0;
      nodeLines[e.n] = e.lines.slice(0, shown);
      nodeState[e.n] = p < 1 ? "working" : e.end;
      nodeBar[e.n] = Math.round(p * 100);
      const last = nodeLines[e.n].at(-1);
      status = graph.nodes[e.n].title + (last ? `: ${last[0]}` : "");
    }
  }

  const first = current.steps[0].n;
  const wires = [
    ...graph.edges.map(([a, b, opts]) => ({ key: `${a}>${b}`, pts: curve(pos[a], pos[b], opts?.via), used: travelled.has(`${a}>${b}`) })),
    { key: `in>${first}`, pts: curve(null, pos[first]), used: true },
  ];

  return (
    <section id="flow" className="flow" aria-labelledby="flow-title">
      <div className="flow-head">
        <h2 id="flow-title">Data flow</h2>
        <span className="hint">Pick an input to run it</span>
        <span className="controls">
          <button type="button" className="btn" onClick={() => pick(caseIndex)}>
            Replay
          </button>
          <button type="button" className="btn" onClick={() => setPlaying((v) => !v)}>
            {playing ? "Pause" : "Play"}
          </button>
        </span>
      </div>
      <div ref={bodyRef} className={`flow-body${narrow ? " narrow" : ""}`}>
        <div className="inbox">
          <div className="inbox-title">{graph.inboxTitle}</div>
          {cases.map((c, k) => (
            <button key={c.name} type="button" aria-pressed={k === caseIndex} onClick={() => pick(k)}>
              <span className="ftag">{c.tag}</span>
              <span className="txt">
                <b>{c.name}</b>
                <span className="meta">{c.meta}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="stage-wrap">
          <div className="stage" style={{ width: W, height: H }} aria-hidden="true">
            {wires.map((w) => {
              const h = hot[w.key];
              return (
                <svg key={w.key} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
                  <path d={pathD(w.pts)} fill="none" stroke={w.used ? "var(--muted)" : "var(--line)"} strokeWidth="2" strokeDasharray={w.used ? undefined : "4 5"} />
                  {h && (
                    <path d={pathD(w.pts)} pathLength="1" fill="none" stroke={toneVar(h.tone)} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - h.p} />
                  )}
                </svg>
              );
            })}
            {Object.entries(pos).map(([id, box]) => {
              const node = graph.nodes[id];
              const st = nodeState[id];
              const cls = st || (onPath.has(id) ? "idle" : "idle-off");
              return (
                <div key={id} className={`node ${cls}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
                  <div className="kind">
                    <span>{node.kind}</span>
                    <span>{STATE_MARK[st] || ""}</span>
                  </div>
                  <b>{node.title}</b>
                  <span className="sub">{node.sub}</span>
                  {(nodeLines[id] || []).map(([text, tone]) => (
                    <span key={text} className="ln" style={{ color: LINE_COLOR[tone] }}>
                      {(LINE_MARK[tone] || "") + text}
                    </span>
                  ))}
                  {st === "working" && (
                    <div className="bar">
                      <i style={{ width: `${nodeBar[id]}%` }} />
                    </div>
                  )}
                </div>
              );
            })}
            {token?.label && (
              <div className="token" style={{ left: token.x, top: token.y, background: toneVar(token.tone), color: onTone(token.tone) }}>
                {token.label}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="sr-only" aria-live="polite">
        {status}
      </div>
    </section>
  );
}
