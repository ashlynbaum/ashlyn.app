import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { site, splitRole } from "@/lib/site";

export const metadata: Metadata = {
  title: `Résumé · ${site.ui.metaTitle}`,
  description: site.resume.summary,
};

const resume = site.resume;
const roles = resume.roles as Record<string, string[]>;

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export default function ResumePage() {
  return (
    <div className="case-shell resume-shell">
      <a className="skip-to-main" href="#main-content">
        {site.ui.skipToMain}
      </a>
      <header className="case-bar">
        <BackLink className="back" href="/">
          <span className="back-desktop">{site.ui.backHome}</span>
          <span className="back-mobile">{site.ui.back}</span>
        </BackLink>
      </header>

      <main id="main-content">
        <article className="resume-sheet">
          <header className="resume-head rv" style={stagger(0)}>
            <div className="resume-id">
              <h1>{site.ui.brand}</h1>
              <p className="resume-role">{resume.title}</p>
              <p className="resume-location">{resume.location}</p>
            </div>
            <div className="resume-contact">
              <a href={site.copy.contact.links.email}>{site.ui.emailDisplay}</a>
              <a href={site.copy.contact.links.linkedin} target="_blank" rel="noopener noreferrer">
                linkedin.com/in/ashlynbaum
              </a>
              <a href={site.copy.contact.links.github} target="_blank" rel="noopener noreferrer">
                github.com/ashlynbaum
              </a>
              <a href="https://ashlyn.app">ashlyn.app</a>
            </div>
          </header>

          <section className="resume-highlights rv" style={stagger(1)} aria-label={resume.labels.highlights}>
            {resume.highlights.map((h) => (
              <div key={h.what} className="resume-hl" style={{ "--c": h.c } as CSSProperties}>
                <span className="resume-hl-n">{h.n}</span>
                <span className="resume-hl-what">{h.what}</span>
                <span className="resume-hl-where">{h.where}</span>
              </div>
            ))}
          </section>

          <section className="resume-sec rv" style={stagger(2)} aria-labelledby="resume-summary">
            <h2 id="resume-summary">{resume.labels.summary}</h2>
            <p className="resume-lead">{resume.summary}</p>
          </section>

          <section className="resume-sec" aria-labelledby="resume-exp">
            <h2 id="resume-exp">{resume.labels.experience}</h2>
            <ol className="resume-timeline">
              {site.work.map((item) => {
                const parts = splitRole(item.role);
                const caseId = site.caseFor[item.name as keyof typeof site.caseFor];
                const siteHref = "href" in item && typeof item.href === "string" ? item.href : undefined;
                const bullets = roles[item.name];
                return (
                  <li key={item.name} className="resume-item" style={{ "--c": item.c } as CSSProperties}>
                    <div className="resume-item-head">
                      <strong>
                        {siteHref ? (
                          <a href={siteHref} target="_blank" rel="noopener noreferrer">
                            {item.name}
                          </a>
                        ) : caseId ? (
                          <Link href={`/work/${caseId}/`}>{item.name}</Link>
                        ) : (
                          item.name
                        )}
                      </strong>
                      <span className="resume-item-title">{parts.title}</span>
                      <span className="resume-item-years">{parts.years}</span>
                    </div>
                    {bullets ? (
                      <ul className="resume-bullets">
                        {bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>{item.desc}</p>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="resume-sec" aria-labelledby="resume-skills">
            <h2 id="resume-skills">{resume.labels.skills}</h2>
            <dl className="resume-skills">
              {resume.skills.map((s) => (
                <div key={s.k}>
                  <dt>{s.k}</dt>
                  <dd>{s.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="resume-sec" aria-labelledby="resume-projects">
            <h2 id="resume-projects">{resume.labels.projects}</h2>
            <div className="resume-projects">
              {site.lab.map((project) => (
                <div key={project.name} className="resume-project">
                  <div className="resume-item-head">
                    <strong>
                      {project.href !== "#" ? (
                        <a
                          href={project.href}
                          {...(project.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          {project.name}
                        </a>
                      ) : (
                        project.name
                      )}
                    </strong>
                    <span className="resume-item-years">{project.kind}</span>
                  </div>
                  <p>{project.line}</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
