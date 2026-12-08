import { Answer, useAsk } from "../components/Ask.jsx";
import home from "../content/home.json";
import { email, githubUrl, to } from "../shared/site.js";

const { questions } = home;

export default function Home() {
  const { currentId, asked, ask } = useAsk(questions);

  return (
    <div className="intro">
      <h1 tabIndex={-1}>Ximing Tao</h1>
      <p>
        {home.tagline} {home.bio}
      </p>

      {/* The questions are part of the sentence; the answer shows underneath. */}
      <p id="ask">
        You can ask me{" "}
        {questions.map((q, i) => (
          <span key={q.id}>
            <button
              type="button"
              className={`ask-inline${asked.has(q.id) ? " asked" : ""}`}
              aria-pressed={q.id === currentId}
              onClick={() => ask(q.id)}
            >
              {q.phrase}
            </button>
            {i === questions.length - 1 ? "." : i === questions.length - 2 ? ", or " : ", "}
          </span>
        ))}
      </p>
      <Answer questions={questions} currentId={currentId} code="Q" note={home.askNote} />

      <nav className="sections" aria-label="Sections">
        {home.sections.map((s) => (
          <a key={s.slug} href={to(s.slug)}>
            {s.title} <span aria-hidden="true">→</span>
          </a>
        ))}
      </nav>

      <p className="muted">
        <a href={githubUrl}>GitHub</a> · <a href={`mailto:${email}`}>Email</a> · <a href={to("palette")}>Colours</a>
      </p>
    </div>
  );
}
