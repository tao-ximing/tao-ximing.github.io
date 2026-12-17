import home from "../content/home.json";
import { PROJECTS } from "../content/projects.js";
import { to } from "../shared/site.js";

/** Work, Notes and Side: the lists the home page links to. @param {{ slug: string }} props */
export default function Section({ slug }) {
  const section = home.sections.find((s) => s.slug === slug);
  const items = home[slug];
  return (
    <div className="intro">
      <h1 tabIndex={-1}>{section.title}</h1>
      <p className="muted">{section.note}</p>
      {items.length === 0 ? (
        <p className="muted">Nothing here yet.</p>
      ) : (
        <ul className="entries">
          {items.map((item) => (
            <li key={item.name} className={item.slug ? "has-stats" : undefined}>
              <div>
                {item.slug ? (
                  <a href={to(`projects/${item.slug}`)}>{item.name}</a>
                ) : item.note ? (
                  <a href={to(`notes/${item.note}`)}>{item.name}</a>
                ) : item.url ? (
                  <a href={item.url}>{item.name} ↗</a>
                ) : (
                  <b>{item.name}</b>
                )}
                <div>{item.what}</div>
                {item.reward && <div className="muted">{item.reward}</div>}
              </div>
              {item.slug && (
                <dl className="entry-stats">
                  {PROJECTS[item.slug].stats.slice(0, 3).map((s) => (
                    <div key={s.label}>
                      <dt>{s.n}</dt>
                      <dd>{s.label}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
