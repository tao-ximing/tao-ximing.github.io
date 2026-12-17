import { NOTES } from "../content/notes.js";
import { to } from "../shared/site.js";

/** One written note: title, body paragraphs and references. @param {{ slug: string }} props  e.g. "notes/ai-motivation" */
export default function Note({ slug }) {
  const n = NOTES[slug.replace(/^notes\//, "")];
  return (
    <article className="intro note">
      <h1 tabIndex={-1}>{n.title}</h1>
      {n.body.map((p) => (
        <p key={p.slice(0, 40)}>{p}</p>
      ))}

      {n.references.length > 0 && (
        <section aria-labelledby="note-refs">
          <h2 id="note-refs">References</h2>
          <ol className="note-refs">
            {n.references.map((r) => (
              <li key={r.text}>
                {r.url ? <a href={r.url}>{r.text}</a> : r.text}
              </li>
            ))}
          </ol>
        </section>
      )}

      <p className="note-back">
        <a href={to("notes")}>← Notes</a>
      </p>
    </article>
  );
}
