import { githubUrl, to } from "../shared/site.js";

/** Shown on every page. @param {{ slug: string }} props */
export default function TopBar({ slug }) {
  const isProject = slug.startsWith("projects/");
  // Match the width of the page below so the bar's edges line up with the content.
  const width = slug === "palette" ? " full" : "";
  return (
    <header className={`topbar${width}`}>
      <a className="brand" href={to("")}>
        Ximing Tao
      </a>
      {isProject ? (
        <span className="where">
          / <a href={to("work")}>work</a> / {slug.slice("projects/".length)}
        </span>
      ) : slug.startsWith("notes/") ? (
        <span className="where">
          / <a href={to("notes")}>notes</a> / {slug.slice("notes/".length)}
        </span>
      ) : slug ? (
        <span className="where">/ {slug}</span>
      ) : null}
      <nav aria-label="Main">
        {isProject && (
          <>
            <a href="#flow">Flow</a>
            <a href="#ask">Ask</a>
          </>
        )}
        <a href={githubUrl}>GitHub</a>
      </nav>
    </header>
  );
}
