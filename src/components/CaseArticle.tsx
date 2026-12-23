import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { FrenchVideoReel } from "@/components/FrenchVideoReel";
import { caseTabIds, site, type CaseStudy } from "@/lib/site";

const caseTabs = caseTabIds.map((tabId) => {
  const study = site.caseStudies[tabId as keyof typeof site.caseStudies];
  return {
    id: tabId,
    label: study.where.split(" · ")[0] ?? tabId,
    color: study.color,
  };
});

function PhoneFrame({
  img,
  alt,
  rot,
  y,
  width,
}: {
  img: string;
  alt: string;
  rot?: string;
  y?: string;
  bg?: string;
  width: number;
}) {
  return (
    <figure
      className="phone-frame"
      style={{
        width,
        transform: `translateY(${y ?? "0px"}) rotate(${rot ?? "0deg"})`,
      }}
    >
      <img src={img} alt={alt} width={620} height={1260} decoding="async" />
    </figure>
  );
}

function CaseKicker({ study }: { study: CaseStudy }) {
  const [company, ...rest] = study.where.split(" · ");
  const prefix = study.kicker
    ? `${study.kicker} · `
    : study.labOnly
      ? ""
      : `${site.ui.caseKicker} `;
  const tail = rest.length ? ` · ${rest.join(" · ")}` : "";

  if (!study.siteHref) {
    return (
      <>
        {prefix}
        {study.where}
      </>
    );
  }

  return (
    <>
      {prefix}
      {company}
      {" · "}
      <a href={study.siteHref} target="_blank" rel="noopener noreferrer">
        {study.siteLabel ?? study.siteHref}
      </a>
      {tail ? <span className="case-kicker-tail">{tail}</span> : null}
    </>
  );
}

export function CaseArticle({ id, study }: { id: string; study: CaseStudy }) {
  const showDraft = site.showDraftSections;
  let section = 0;
  const nextSection = () => String(++section).padStart(2, "0");

  return (
    <div className="case-shell">
      <a className="skip-to-main" href="#main-content">
        {site.ui.skipToMain}
      </a>
      <header className="case-bar">
        <BackLink className="back" href="/">
          <span className="back-desktop">{site.ui.backHome}</span>
          <span className="back-mobile">{site.ui.back}</span>
        </BackLink>
        <nav className="case-tabs" aria-label={study.labOnly ? "Projects" : "Case studies"}>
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
            <CaseKicker study={study} />
          </p>
          <h1>{study.title}</h1>
          <p className="case-dek">{study.dek}</p>
          {study.visitHref ? (
            <p className="case-visit">
              <a href={study.visitHref} target="_blank" rel="noopener noreferrer">
                {study.visitLabel ?? study.visitHref} <span aria-hidden="true">↗</span>
              </a>
            </p>
          ) : null}
          <dl className="case-meta">
            {study.meta.map((item) => (
              <div key={item.k}>
                <dt>{item.k}</dt>
                <dd>{item.v}</dd>
              </div>
            ))}
          </dl>
          {study.liveHref ? (
            <p className="case-live">
              <a href={study.liveHref} target="_blank" rel="noopener noreferrer">
                {study.liveLabel ?? study.liveHref} ↗
              </a>
            </p>
          ) : null}
          {study.leadN ? (
            <div className="case-band" style={{ background: study.color }}>
              <div>
                <span className="case-band-n">{study.leadN}</span>
                {study.leadMsg ? <span className="case-band-msg">{study.leadMsg}</span> : null}
                {study.leadSub ? <span className="case-band-sub">{study.leadSub}</span> : null}
              </div>
              {study.leadImg ? (
                <img
                  className="case-band-art"
                  src={study.leadImg}
                  alt={study.leadAlt ?? study.title}
                  width={1600}
                  height={840}
                  fetchPriority="high"
                  decoding="async"
                />
              ) : study.heroImg ? (
                <span className="case-band-shot">
                  <span className="case-band-shot-bar">
                    <span />
                    <span />
                    <span />
                  </span>
                  <img src={study.heroImg} alt={study.heroAlt ?? study.title} />
                </span>
              ) : null}
            </div>
          ) : study.heroPhones?.length ? (
            <div className="case-phones" style={{ background: `${study.color}22` }}>
              {study.heroPhones.map((phone) => (
                <PhoneFrame key={phone.img} {...phone} width={214} />
              ))}
            </div>
          ) : study.heroImg ? (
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
          ) : study.heroSlot ? (
            <div className="case-slot">{study.heroSlot}</div>
          ) : null}
          {study.img2 ? (
            <figure className="case-second">
              <img src={study.img2} alt={study.img2Alt ?? ""} width={1200} height={750} decoding="async" />
              {study.img2Cap ? <figcaption>{study.img2Cap}</figcaption> : null}
            </figure>
          ) : null}
          <section className="case-sec">
            <h2>
              {nextSection()} {site.ui.problem}
            </h2>
            <p className="case-lead">{study.problem}</p>
          </section>
          <section className="case-sec">
            <h2>
              {nextSection()} {site.ui.whatIDid}
            </h2>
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
          {study.governmentWork ? (
            <section className="case-results">
              <h2>{study.governmentWork.title}</h2>
              <div className="gov-grid">
                {study.governmentWork.items.map((item) => (
                  <article key={item.k} className="gov-card" style={{ borderTopColor: study.color }}>
                    <p className="call-k" style={{ color: study.color }}>
                      {item.k}
                    </p>
                    <h3>{item.h}</h3>
                    <p>{item.p}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
          {study.download ? (
            <a className="guide-card" href={study.download.href} download={study.download.file}>
              <img src={study.download.cover} alt="" width={170} height={241} />
              <span>
                <span className="guide-meta">{study.download.meta}</span>
                <strong>{study.download.title}</strong>
                <span className="guide-line">{study.download.line}</span>
                <span className="guide-btn">{study.download.button}</span>
              </span>
            </a>
          ) : null}
          {study.screens?.length ? (
            <section className="case-screens">
              <h2>
                {nextSection()} {site.ui.screensTitle}
              </h2>
              {study.screensLine ? <p className="screens-line">{study.screensLine}</p> : null}
              {study.screens.map((group) => (
                <div className="screen-group" key={group.k}>
                  <div>
                    <p className="call-k" style={{ color: study.color }}>
                      {group.k}
                    </p>
                    <h3>{group.h}</h3>
                    <p>{group.p}</p>
                  </div>
                  <div className="screen-shots">
                    {group.shots.map((shot) => (
                      <figure key={shot.img}>
                        <img src={shot.img} alt={shot.alt} width={756} height={1638} decoding="async" />
                        <figcaption>{shot.cap}</figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ) : null}
          {study.pipe?.length ? (
            <section className="case-results">
              <h2>
                {nextSection()} {study.pipeTitle ?? site.ui.pipelineTitle}
              </h2>
              {study.pipeLine ? <p className="screens-line">{study.pipeLine}</p> : null}
              <div className="pipe-grid">
                {study.pipe.map((stage) => (
                  <article
                    key={stage.n}
                    className="pipe-card"
                    style={stage.check ? { borderColor: study.color } : undefined}
                  >
                    <span className="n" style={{ color: study.color }}>
                      {stage.n}
                    </span>
                    <strong>{stage.h}</strong>
                    <p>{stage.p}</p>
                    {stage.check ? (
                      <span className="pipe-check" style={{ background: study.color }}>
                        {stage.check}
                      </span>
                    ) : null}
                  </article>
                ))}
              </div>
              {study.pipeStack ? <p className="pipe-stack">{study.pipeStack}</p> : null}
            </section>
          ) : null}
          {study.evals?.length ? (
            <section className="case-results">
              <h2>
                {nextSection()} {study.evalTitle ?? site.ui.evalsTitle}
              </h2>
              {study.evalLine ? <p className="screens-line">{study.evalLine}</p> : null}
              <table className="eval-table">
                <thead>
                  <tr>
                    <th>{site.ui.evalStage}</th>
                    <th>{site.ui.evalWhat}</th>
                    <th>{site.ui.evalHow}</th>
                    <th>{site.ui.evalFail}</th>
                  </tr>
                </thead>
                <tbody>
                  {study.evals.map((row) => (
                    <tr key={row.stage}>
                      <td>{row.stage}</td>
                      <td>{row.what}</td>
                      <td>{row.how}</td>
                      <td>{row.fail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}
          {study.calls?.length ? (
            <section className="case-results">
              <h2>
                {nextSection()} {study.callsTitle ?? site.ui.calls}
              </h2>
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
              {nextSection()} {site.ui.resultSection}
            </h2>
            <div className={study.results.length === 3 ? "result-grid" : "result-grid result-grid-wide"}>
              {study.results.map((result) => (
                <div key={result.n} className="result-card" style={{ borderTopColor: study.color }}>
                  <div className="big" style={{ color: study.color }}>
                    {result.n}
                  </div>
                  <p>{result.what}</p>
                </div>
              ))}
            </div>
            {study.videos?.length ? (
              <>
                {study.videosLine ? <p className="screens-line video-line">{study.videosLine}</p> : null}
                <FrenchVideoReel videos={study.videos} />
                {study.videosHref ? (
                  <p className="video-cta">
                    <a className="pill-cta" href={study.videosHref} target="_blank" rel="noopener noreferrer">
                      {study.videosLabel ?? study.videosHref}
                    </a>
                  </p>
                ) : null}
              </>
            ) : null}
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
                {nextSection()} {site.ui.differently}
              </h2>
              <p className="case-lead">{study.diff}</p>
            </section>
          ) : null}
          {study.nextHref && study.nextLabel ? (
            <p className="case-next">
              <Link href={study.nextHref}>
                {study.nextLabel}
                {"\u00A0"}
                <span aria-hidden="true">→</span>
              </Link>
            </p>
          ) : null}
        </article>
      </main>
    </div>
  );
}
