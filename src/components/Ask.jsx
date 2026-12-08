import { useState } from "react";
import { email, githubUrl } from "../shared/site.js";

/**
 * Pre-written Q&A state: only the current question is shown, and asked ones
 * are remembered so their buttons can be marked.
 * @param {{ id: string }[]} questions
 */
export function useAsk(questions) {
  const [currentId, setCurrentId] = useState(questions[0].id);
  const [asked, setAsked] = useState(() => new Set([questions[0].id]));
  const ask = (id) => {
    setCurrentId(id);
    setAsked((prev) => new Set(prev).add(id));
  };
  return { currentId, asked, ask };
}

/**
 * The current answer, with its source trace.
 * @param {{ questions: object[], currentId: string, code: string, sourcePrefix?: string, note: string }} props
 */
export function Answer({ questions, currentId, code, sourcePrefix = "", note }) {
  const index = questions.findIndex((q) => q.id === currentId);
  const current = questions[index];
  return (
    <div className="answer" aria-live="polite">
      <div className="q">{current.q}</div>
      <div className="a">
        {current.text}
        {current.isContact && (
          <div className="contact">
            GitHub: <a href={githubUrl}>github.com/tao-ximing</a>
            <br />
            Email: <a href={`mailto:${email}`}>{email}</a>
          </div>
        )}
      </div>
      <div className="trace">
        {note} · {code}-{String(index + 1).padStart(2, "0")} · Source: {sourcePrefix}
        {current.src}
      </div>
    </div>
  );
}

/** Project Q&A: heading, current answer, one button per question. */
export default function Ask({ title, note, code, sourcePrefix, questions }) {
  const { currentId, asked, ask } = useAsk(questions);
  return (
    <section id="ask" aria-labelledby="ask-title">
      <h2 id="ask-title" className="section-title">
        {title}
      </h2>
      <Answer questions={questions} currentId={currentId} code={code} sourcePrefix={sourcePrefix} note={note} />
      <div className="ask-buttons">
        {questions.map((q) => (
          <button
            key={q.id}
            type="button"
            className={asked.has(q.id) ? "asked" : undefined}
            aria-pressed={q.id === currentId}
            onClick={() => ask(q.id)}
          >
            {asked.has(q.id) && q.id !== currentId ? `✓ ${q.q}` : q.q}
          </button>
        ))}
      </div>
    </section>
  );
}
