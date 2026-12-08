import { githubUrl, to } from "../shared/site.js";

/** @param {{ slug: string }} props */
export default function TopBar({ slug }) {
  const isProject = slug.startsWith("projects/");
  return (
    <header className="topbar">
      <a className="brand" href={to("")} aria-label="Ximing Tao, home">
        XIMING.TAO
      </a>
      <span className="where">~/{slug || "home"}</span>
      {slug === "" && <span className="level">LV 4 · 4 QUESTS CLEARED</span>}
      <nav aria-label="Main">
        {isProject ? (
          <>
            <a href={to("")}>← Home</a>
            <a href="#flow">/flow</a>
            <a href="#ask">/ask</a>
          </>
        ) : slug === "" ? (
          <>
            <a href="#quests">/projects</a>
            <a href="#ask">/ask</a>
            <a href="#log">/log</a>
          </>
        ) : (
          <a href={to("")}>← Home</a>
        )}
        <a href={to("palette")} aria-current={slug === "palette" ? "page" : undefined}>
          /palette
        </a>
        <a href={githubUrl}>github ↗</a>
      </nav>
    </header>
  );
}
