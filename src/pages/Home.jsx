import Ask from "../components/Ask.jsx";
import home from "../content/home.json";
import { to } from "../shared/site.js";

const ASCII = `██╗  ██╗██╗███╗   ███╗██╗███╗   ██╗ ██████╗
╚██╗██╔╝██║████╗ ████║██║████╗  ██║██╔════╝
 ╚███╔╝ ██║██╔████╔██║██║██╔██╗ ██║██║  ███╗
 ██╔██╗ ██║██║╚██╔╝██║██║██║╚██╗██║██║   ██║
██╔╝ ██╗██║██║ ╚═╝ ██║██║██║ ╚████║╚██████╔╝
╚═╝  ╚═╝╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝ ╚═════╝ `;

export default function Home() {
  return (
    <div className="page home">
      <aside className="hud" aria-label="Character sheet">
        <section className="card">
          <h2 className="hud-name">XIMING</h2>
          <div className="hud-meta">{home.class}</div>
          <div className="hud-meta">{home.alignment}</div>
          <p>{home.passive}</p>
        </section>

        <section className="card">
          <h2 className="label">STATS · PROJECT COUNT</h2>
          <div className="stats">
            {home.stats.map((s) => (
              <div key={s.name} style={{ display: "contents" }}>
                <span>{s.name}</span>
                <span className="pips" role="img" aria-label={`${s.n} of 4 projects`}>
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={i < s.n ? "on" : undefined} />
                  ))}
                </span>
                <span className="pixel" aria-hidden="true">
                  {s.n}
                </span>
              </div>
            ))}
          </div>
          <h2 className="label" style={{ marginTop: 20 }}>
            EQUIPPED
          </h2>
          <div className="chips" style={{ marginTop: 10 }}>
            {home.gear.map((g) => (
              <span key={g} className="chip">
                {g}
              </span>
            ))}
          </div>
        </section>

        <section id="log" className="card">
          <h2 className="label">QUEST LOG · WRITING</h2>
          <ul className="log-list">
            {home.essays.map((e) => (
              <li key={e.title}>
                [ ] {e.title} <span className="muted">· {e.kind}</span>
              </li>
            ))}
            <li className="muted">[ ] [Next post]</li>
          </ul>
        </section>

        <section className="card">
          <h2 className="label">BAG · SIDE PROJECTS</h2>
          <div className="bag">
            <div className="item">Home KTV</div>
            <div />
            <div />
            <div />
          </div>
        </section>
      </aside>

      <div className="home-main">
        <section>
          <pre className="ascii" aria-hidden="true">
            {ASCII}
          </pre>
          <h1 className="tagline" tabIndex={-1}>
            <span className="sr-only">Ximing Tao. </span>
            {home.tagline}
          </h1>
        </section>

        <section id="quests" aria-labelledby="quests-title">
          <div className="section-head">
            <h2 id="quests-title">QUESTS CLEARED</h2>
            <span className="sans muted" style={{ fontSize: 12 }}>
              Click a card for the data flow and Q&amp;A
            </span>
          </div>
          <div className="quests">
            {home.quests.map((q) => (
              <a key={q.slug} className="quest" href={to(`projects/${q.slug}`)}>
                <span className="tag">{q.tag}</span>
                <span className="name">{q.name}</span>
                <span className="what">{q.what}</span>
                <span className="reward">Reward: {q.reward}</span>
                <span className="cta">View project →</span>
              </a>
            ))}
          </div>
        </section>

        <Ask
          title="ASK · ME"
          note={home.askNote}
          code="Q"
          questions={home.questions}
          groups={home.groups}
          footer={home.askFooter}
        />
      </div>
    </div>
  );
}
