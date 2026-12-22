import Link from "next/link";
import { caseIds, site, type CaseStudy } from "@/lib/site";

const caseTabs = caseIds.map((tabId) => {
  const study = site.caseStudies[tabId as keyof typeof site.caseStudies];
  return {
    id: tabId,
    label: study.where.split(" · ")[0] ?? tabId,
    color: study.color,
  };
});

export function CaseArticle({ id, study }: { id: string; study: CaseStudy }) {
  const showDraft = site.showDraftSections;
  return (
    <div className="case-shell">
      <a className="skip-to-main" href="#main-content">
        {site.ui.skipToMain}
      </a>
      <header className="case-bar">
        <Link className="back" href="/">
          <span className="back-desktop">{site.ui.backHome}</span>
          <span className="back-mobile">{site.ui.back}</span>
        </Link>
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
      </header>
      <main id="main-content">
        <article className="case-article">
          <p className="case-kicker" style={{ color: study.color }}>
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
            <img
              className="case-hero"
              src={study.heroImg}
              alt={study.heroAlt ?? study.title}
              width={1200}
              height={750}
              fetchPriority="high"
              decoding="async"
              style={{
                objectFit: study.heroFit === "contain" ? "contain" : "cover",
                objectPosition: study.heroFit === "contain" ? "center" : "50% 0",
                background: study.heroBg,
                aspectRatio: study.heroFit === "contain" ? "auto" : undefined,
              }}
            />
          ) : (
            <div className="case-slot">{study.heroSlot}</div>
          )}
          {study.img2 ? (
            <figure className="case-second">
              <img src={study.img2} alt={study.img2Alt ?? ""} width={1200} height={750} decoding="async" />
              {study.img2Cap ? <figcaption>{study.img2Cap}</figcaption> : null}
            </figure>
          ) : null}
          <section className="case-sec">
            <h2>01 {site.ui.problem}</h2>
            <p className="case-lead">{study.problem}</p>
          </section>
          <section className="case-sec">
            <h2>02 {site.ui.whatIDid}</h2>
            <ol className="case-did">
              {study.did.map((step) => (
                <li key={step.n}>
                  <span className="n" style={{ color: study.color }}>
                    {step.n}
                  </span>
                  <span>
                    <strong>{step.h}</strong>
                    <span className="p">{step.p}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          {study.calls?.length ? (
            <section className="case-results">
              <h2>03 {site.ui.calls}</h2>
              <div className="result-grid">
                {study.calls.map((call) => (
                  <div key={call.k} className="result-card" style={{ borderTopColor: study.color }}>
                    <div className="call-k" style={{ color: study.color }}>
                      {call.k}
                    </div>
                    <strong className="call-h">{call.h}</strong>
                    <p>{call.p}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          {showDraft && (
            <section className="case-sec">
              <h2>{site.ui.choseNot}</h2>
              <div className="draft-box">{site.ui.choseNotPlaceholder}</div>
            </section>
          )}
          <section className="case-results">
            <h2>
              {study.calls?.length ? "04" : "03"} {site.ui.resultSection}
            </h2>
            <div className="result-grid">
              {study.results.map((result) => (
                <div key={result.n} className="result-card" style={{ borderTopColor: study.color }}>
                  <div className="big" style={{ color: study.color }}>
                    {result.n}
                  </div>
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
                    <figure key={artifact.slot} className="artifact-fig">
                      <div className="case-slot artifact-slot">{artifact.slot}</div>
                      <figcaption>{artifact.cap}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
              {!study.diff && (
                <section className="case-sec">
                  <h2>{site.ui.differently}</h2>
                  <div className="draft-box">{site.ui.differentlyPlaceholder}</div>
                </section>
              )}
            </>
          )}
          {study.diff ? (
            <section className="case-sec">
              <h2>
                {study.calls?.length ? "05" : "04"} {site.ui.differently}
              </h2>
              <p className="case-lead">{study.diff}</p>
            </section>
          ) : null}
        </article>
      </main>
    </div>
  );
}
