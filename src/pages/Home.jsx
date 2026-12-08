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

      <h2>Projects</h2>
      <ul>
        {home.quests.map((q) => (
          <li key={q.slug}>
            <a href={to(`projects/${q.slug}`)}>{q.name}</a>: {q.what}. <span className="muted">{q.reward}.</span>
          </li>
        ))}
      </ul>

      <h2>Writing</h2>
      <ul>
        {home.essays.map((e) => (
          <li key={e.title}>
            {e.title} <span className="muted">({e.kind}, drafting)</span>
          </li>
        ))}
      </ul>

      <h2>Elsewhere</h2>
      <p>
        <a href={githubUrl}>GitHub</a> · <a href={`mailto:${email}`}>Email</a> · <a href={to("palette")}>Colours</a>
      </p>
      <p className="muted">{home.afterHours}</p>
    </div>
  );
}
