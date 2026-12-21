import Link from "next/link";
import { site, type CaseStudy } from "@/lib/site";

const caseTabs = [
  { id: "freshpaint", label: "Freshpaint", color: "#C6FF3D" },
  { id: "onesignal", label: "OneSignal", color: "#FF5C39" },
  { id: "accreditron", label: "Accreditron", color: "#3D7BFF" },
];

export function CaseArticle({ id, study }: { id: string; study: CaseStudy }) {
  const showDraft = site.showDraftSections;
  return (
    <div className="case-shell">
      <div className="case-bar">
        <Link className="back" href="/"><span className="back-desktop">{site.ui.backHome}</span><span className="back-mobile">{site.ui.back}</span></Link>
        <nav className="case-tabs" aria-label="Case studies">
          {caseTabs.map((tab) => (
            <Link
              key={tab.id}
              href={`/work/${tab.id}/`}
              aria-current={tab.id === id ? "page" : undefined}
              style={tab.id === id ? { borderBottomColor: tab.color, color: "var(--text)" } : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
      <article className="case-article">
        <p style={{ margin: "0 0 22px", fontFamily: "var(--font-mono)", fontSize: 13, color: study.color }}>
          {site.ui.caseKicker} {study.where}
        </p>
        <h1>{study.title}</h1>
        <p className="case-dek">{study.dek}</p>
        <dl className="case-meta">
          {study.meta.map((item) => (
            <div key={item.k}>
              <dt>{item.k}</dt>
              <dd>{item.v}</dd>
            </div>
          ))}
        </dl>
        {study.heroImg ? (
          <img className="case-hero" src={study.heroImg} alt={study.heroAlt ?? study.title} />
        ) : (
          <div className="case-slot">{study.heroSlot}</div>
        )}
        <section className="case-sec">
          <h2>{site.ui.problem}</h2>
          <p className="case-lead">{study.problem}</p>
        </section>
        <section className="case-sec">
          <h2>{site.ui.whatIDid}</h2>
          <ol className="case-did">
            {study.did.map((step) => (
              <li key={step.n}>
                <span className="n" style={{ color: study.color }}>{step.n}</span>
                <span>
                  <strong>{step.h}</strong>
                  <span className="p">{step.p}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
        {showDraft && (
          <section className="case-sec">
            <h2>{site.ui.choseNot}</h2>
            <div className="draft-box">{site.ui.choseNotPlaceholder}</div>
          </section>
        )}
        <section className="case-results">
          <h2>{site.ui.resultSection}</h2>
          <div className="result-grid">
            {study.results.map((result) => (
              <div key={result.n} style={{ borderTop: `2px solid ${study.color}`, paddingTop: 20 }}>
                <div className="big" style={{ color: study.color }}>{result.n}</div>
                <p>{result.what}</p>
              </div>
            ))}
          </div>
        </section>
        {showDraft && (
          <>
            <section className="case-results">
              <h2>{site.ui.artifacts}</h2>
              <div className="result-grid">
                {study.artifacts.map((artifact) => (
                  <figure key={artifact.slot} style={{ margin: 0 }}>
                    <div className="case-slot" style={{ aspectRatio: "4 / 3", marginTop: 0 }}>{artifact.slot}</div>
                    <figcaption style={{ marginTop: 12, fontSize: 15, color: "var(--text2)" }}>{artifact.cap}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
            <section className="case-sec">
              <h2>{site.ui.differently}</h2>
              <div className="draft-box">{site.ui.differentlyPlaceholder}</div>
            </section>
          </>
        )}
      </article>
    </div>
  );
}
