import Ask from "../components/Ask.jsx";
import Figure from "../components/Figure.jsx";
import Flow from "../components/Flow.jsx";
import { PROJECTS } from "../content/projects.js";
import { to } from "../shared/site.js";

/** @param {{ slug: string }} props  route slug, e.g. "projects/school-management" */
export default function Project({ slug }) {
  const d = PROJECTS[slug.replace(/^projects\//, "")];
  return (
    <div className="project">
      <section className="project-head">
        <div className="intro">
          <h1 tabIndex={-1} style={{ marginTop: 0 }}>{d.name}</h1>
          <p className="summary">{d.summary}</p>
          <p className="constraints">{d.constraints}</p>
          <div className="chips">
            {d.gear.map((g) => (
              <span key={g} className="chip">
                {g}
              </span>
            ))}
          </div>
        </div>
        <div className="stat-grid">
          {d.stats.map((s) => (
            <div key={s.label} className="stat">
              <div className="n" style={{ color: `var(--${s.tone || "ink"})` }}>
                {s.n}
              </div>
              <div className="l">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="glance-title">
        <h2 id="glance-title" className="section-title">
          At a glance
        </h2>
        <div className="figs">
          {d.figs.map((f) => (
            <Figure key={f.title} f={f} />
          ))}
        </div>
      </section>

      <Flow graph={d.graph} />

      <Ask
        title="Ask about this project"
        note="Pre-written from the project docs"
        code={d.code}
        sourcePrefix="project doc / "
        questions={d.qa}
      />

      <nav className="project-nav" aria-label="Projects">
        <a href={to("work")}>← Work</a>
        <a href={to(`projects/${d.next.slug}`)}>{d.next.label}</a>
      </nav>
    </div>
  );
}
