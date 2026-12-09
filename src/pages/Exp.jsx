import exp from "../content/exp.json";
import { assetBase, linkedinUrl, to } from "../shared/site.js";

/** One résumé row: dates (or a label) on the left, details on the right. */
function Row({ side, children }) {
  return (
    <div className="cv-row">
      <div className="cv-side">{side}</div>
      <div className="cv-main">{children}</div>
    </div>
  );
}

/** The résumé as a page; the PDF is the same résumé for download. */
export default function Exp() {
  return (
    <div className="intro cv">
      <h1 tabIndex={-1}>Exp</h1>
      <p className="muted">
        <a href={`${assetBase}${exp.pdf}`}>Résumé (PDF)</a> · <a href={linkedinUrl}>LinkedIn</a>
      </p>

      <section aria-labelledby="cv-experience">
        <h2 id="cv-experience" className="section-title">
          Experience
        </h2>
        {exp.experience.map((job) => (
          <Row key={job.dates} side={job.dates}>
            <div className="cv-title">
              {job.title}
              {job.org && <span> · {job.org}</span>}
            </div>
            {job.place && <div className="muted cv-place">{job.place}</div>}
            {job.projects.map((p) => (
              <div key={p.text} className="cv-project">
                {p.name &&
                  (p.slug ? (
                    <a href={to(`projects/${p.slug}`)}>{p.name} →</a>
                  ) : (
                    <b>{p.name}</b>
                  ))}
                <div>{p.text}</div>
              </div>
            ))}
          </Row>
        ))}
      </section>

      <section aria-labelledby="cv-side">
        <h2 id="cv-side" className="section-title">
          Side projects
        </h2>
        {exp.sideProjects.map((p) => (
          <Row key={p.name} side={<a href={p.url}>{p.name}</a>}>
            {p.text}
          </Row>
        ))}
      </section>

      <section aria-labelledby="cv-education">
        <h2 id="cv-education" className="section-title">
          Education
        </h2>
        {exp.education.map((e) => (
          <Row key={e.title} side={e.dates}>
            <div className="cv-title">
              {e.title} <span>· {e.org}</span>
            </div>
            <div className="muted cv-place">{e.place}</div>
          </Row>
        ))}
      </section>

      <section aria-labelledby="cv-skills">
        <h2 id="cv-skills" className="section-title">
          Skills
        </h2>
        {exp.skills.map((s) => (
          <Row key={s.label} side={s.label}>
            {s.text}
          </Row>
        ))}
      </section>

      <section aria-labelledby="cv-other">
        <h2 id="cv-other" className="section-title">
          Additional information
        </h2>
        {exp.other.map((o) => (
          <Row key={o} side="">
            {o}
          </Row>
        ))}
      </section>
    </div>
  );
}
