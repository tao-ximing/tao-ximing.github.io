import { useState } from "react";
import { email, githubUrl } from "../shared/site.js";

/**
 * Pre-written Q&A. Only the latest question and answer are shown, so the box
 * never grows; asked questions get a ✓ on their button.
 * @param {{
 *   title: string, note: string, code: string, sourcePrefix?: string,
 *   questions: { id: string, q: string, text: string, src: string, g?: number, isContact?: boolean }[],
 *   groups?: string[], footer?: string,
 * }} props
 */
export default function Ask({ title, note, code, sourcePrefix = "", questions, groups, footer }) {
  const [currentId, setCurrentId] = useState(questions[0].id);
  const [asked, setAsked] = useState(() => new Set([questions[0].id]));

  const index = questions.findIndex((q) => q.id === currentId);
  const current = questions[index];
  const trace = `${code}-${String(index + 1).padStart(2, "0")} · Source: ${sourcePrefix}${current.src}`;

  const ask = (id) => {
    setCurrentId(id);
    setAsked((prev) => new Set(prev).add(id));
  };

  const buttons = (list) => (
    <div className="ask-buttons">
      {list.map((q) => {
        const isAsked = asked.has(q.id);
        return (
          <button
            key={q.id}
            type="button"
            className={isAsked ? "asked" : undefined}
            aria-pressed={q.id === currentId}
            onClick={() => ask(q.id)}
          >
            {isAsked ? `✓ ${q.q}` : q.q}
          </button>
        );
      })}
    </div>
  );

  return (
    <section id="ask" className="ask" aria-labelledby="ask-title">
      <div className="ask-head">
        <h2 id="ask-title">{title}</h2>
        <span>{note}</span>
      </div>
      <div className="ask-turn" aria-live="polite">
        <div className="ask-q">
          <span className="who">guest@site</span>
          <span className="muted">:~$ </span>
          <span className="q">{current.q}</span>
        </div>
        <div className="ask-a">
          <span className="nametag">XIMING</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="bubble">
              <div>{current.text}</div>
              {current.isContact && (
                <div className="contact">
                  github → <a href={githubUrl}>github.com/tao-ximing</a>
                  <br />
                  mail&nbsp;&nbsp; → <a href={`mailto:${email}`}>{email}</a>
                </div>
              )}
            </div>
            <div className="trace">{trace}</div>
          </div>
        </div>
      </div>
      <div className="ask-options">
        {groups
          ? groups.map((g, gi) => (
              <div key={g}>
                <div className="ask-group-title">{g}</div>
                {buttons(questions.filter((q) => q.g === gi))}
              </div>
            ))
          : buttons(questions)}
        {footer && <div className="ask-footer">{footer}</div>}
      </div>
    </section>
  );
}
