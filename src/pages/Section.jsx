import home from "../content/home.json";
import { to } from "../shared/site.js";

/** Work, Notes and Side: the lists the home page links to. @param {{ slug: string }} props */
export default function Section({ slug }) {
  const section = home.sections.find((s) => s.slug === slug);
  const items = home[slug];
  return (
    <div className="intro under-bar">
      <h1 tabIndex={-1}>{section.title}</h1>
      <p className="muted">{section.note}</p>
      {items.length === 0 ? (
        <p className="muted">Nothing here yet.</p>
      ) : (
        <ul className="entries">
          {items.map((item) => (
            <li key={item.name}>
              {item.slug ? <a href={to(`projects/${item.slug}`)}>{item.name}</a> : <b>{item.name}</b>}
              <div>{item.what}</div>
              {item.reward && <div className="muted">{item.reward}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
