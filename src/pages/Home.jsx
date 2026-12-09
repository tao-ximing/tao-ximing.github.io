import { Answer, useAsk } from "../components/Ask.jsx";
import home from "../content/home.json";
import { email, githubUrl, linkedinUrl, to } from "../shared/site.js";

const { questions } = home;

export default function Home() {
  const { currentId, ask } = useAsk(questions[0].id);

  return (
    <div className="intro home">
      <div className="home-main">
        {/* The name is already in the top bar; the page opens with the bio. */}
        <h1 tabIndex={-1}>{home.about.title}</h1>
        <p>{home.about.text}</p>

        {/* The questions are part of the sentence; the answer shows underneath. */}
        <p id="ask">
          You can also ask me{" "}
          {questions.map((q, i) => (
            <span key={q.id}>
              <button
                type="button"
                className="ask-inline"
                aria-pressed={q.id === currentId}
                onClick={() => ask(q.id)}
              >
                {q.phrase}
              </button>
              {i === questions.length - 1
                ? "."
                : i === questions.length - 2
                  ? ", or "
                  : ", "}
            </span>
          ))}
        </p>
        <Answer questions={questions} currentId={currentId} code="Q" />
      </div>

      <nav className="sections" aria-label="Sections">
        {home.sections.map((s) => (
          <a key={s.slug} href={to(s.slug)}>
            {s.title} <span aria-hidden="true">→</span>
          </a>
        ))}
      </nav>

      <p className="muted home-foot">
        <a href={githubUrl}>GitHub</a> · <a href={linkedinUrl}>LinkedIn</a> · <a href={`mailto:${email}`}>Email</a> ·{" "}
        <a href={to("palette")}>Colours</a>
      </p>
    </div>
  );
}
