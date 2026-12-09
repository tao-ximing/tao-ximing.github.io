import { useState } from "react";
import { email, githubUrl, linkedinUrl } from "../shared/site.js";

/** The question currently shown; only one answer is visible at a time. */
export function useAsk(initialId = null) {
  const [currentId, setCurrentId] = useState(initialId);
  return { currentId, ask: setCurrentId };
}

/**
 * The current answer, with its source trace.
 * @param {{ questions: object[], currentId: string, code: string, sourcePrefix?: string }} props
 */
export function Answer({ questions, currentId, code, sourcePrefix = "" }) {
  const index = questions.findIndex((q) => q.id === currentId);
  const current = questions[index];
  return (
    <div className="answer" aria-live="polite">
      <div className="q">{current.q}</div>
      <div className="a">
        {current.text}
        {current.list && (
          <ul className="answer-list">
            {current.list.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        {current.isContact && (
          <div className="contact">
            GitHub: <a href={githubUrl}>github.com/tao-ximing</a>
            <br />
            LinkedIn: <a href={linkedinUrl}>linkedin.com/in/ximing-tao</a>
            <br />
            Email: <a href={`mailto:${email}`}>{email}</a>
          </div>
        )}
      </div>
      <div className="trace">
        {code}-{String(index + 1).padStart(2, "0")} · Source: {sourcePrefix}
        {current.src}
      </div>
    </div>
  );
}

/** Project Q&A: heading, current answer, one button per question. */
export default function Ask({ title, code, sourcePrefix, questions }) {
  const { currentId, ask } = useAsk(questions[0].id);
  return (
    <section id="ask" aria-labelledby="ask-title">
      <h2 id="ask-title" className="section-title">
        {title}
      </h2>
      <Answer questions={questions} currentId={currentId} code={code} sourcePrefix={sourcePrefix} />
      <ul className="ask-list">
        {questions.map((q) => (
          <li key={q.id}>
            <button type="button" className="ask-inline" aria-pressed={q.id === currentId} onClick={() => ask(q.id)}>
              {q.q}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
