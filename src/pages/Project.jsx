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
      <header className="project-head">
        <h1 tabIndex={-1}>{d.name}</h1>
        <p>{d.summary}</p>
        <p className="muted">{d.constraints}</p>
        <p className="muted">Built with {d.gear.join(", ")}.</p>
        <dl className="stats">
          {d.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.n}</dt>
              <dd>{s.label}</dd>
            </div>
          ))}
        </dl>
      </header>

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

      <Ask title="Ask about this project" code={d.code} sourcePrefix="project doc / " questions={d.qa} />

      <nav className="project-nav" aria-label="Projects">
        <a href={to("work")}>← Work</a>
        <a href={to(`projects/${d.next.slug}`)}>{d.next.label}</a>
      </nav>
    </div>
  );
}
