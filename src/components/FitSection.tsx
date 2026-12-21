"use client";

import Link from "next/link";
import { fitRoleIds, site, type FitRoleId } from "@/lib/site";

type Props = {
  role: FitRoleId | null;
  fading: boolean;
  copied: boolean;
  compact?: boolean;
  onPick: (role: FitRoleId | null) => void;
  onCopy: () => void;
};

export function FitSection({ role, fading, copied, compact, onPick, onCopy }: Props) {
  const selected = role ? site.fitRoles[role] : null;
  const tabs: (FitRoleId | null)[] = [null, ...fitRoleIds];
  const headingId = compact ? "fit-hm" : "fit-h";

  const onTabKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.indexOf(role);
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    event.preventDefault();
    onPick(tabs[next]);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]");
    buttons[next]?.focus();
  };

  const swapStyle = {
    opacity: fading ? 0 : 1,
    translate: fading ? (compact ? "0 -30px" : "0 -36px") : "0 0",
    scale: fading ? (compact ? ".92" : ".9") : "1",
  } as const;

  return (
    <div className={compact ? "fit-screen-inner fit-compact" : "fit-inner"}>
      <h2 id={headingId}>{site.copy.fitIntro.heading}</h2>

      {selected && (
        <div
          className="tablist"
          role="tablist"
          aria-labelledby={headingId}
          onKeyDown={onTabKey}
        >
          {tabs.map((id, index) => {
            const on = role === id;
            const color = id ? site.fitRoles[id].color : "#D4D4D4";
            const tabId = `tab-${compact ? "m" : "d"}-${id ?? "overview"}`;
            return (
              <button
                key={id ?? "overview"}
                id={tabId}
                type="button"
                className="tab dctab"
                role="tab"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onClick={() => onPick(id)}
                style={{
                  ["--c" as string]: color,
                  animationDelay: `${index * 45}ms`,
                }}
              >
                {id ? site.fitRoles[id].label : site.ui.overview}
              </button>
            );
          })}
        </div>
      )}

      <div
        className="panel"
        role="tabpanel"
        aria-label={selected ? selected.label : site.ui.overview}
      >
        {!selected && (
          <>
            <div className="dcin fade-swap" style={swapStyle}>
              <p className="lede">{site.copy.fitIntro.lede}</p>
              {compact ? (
                <div className="how-compact-list">
                  {site.copy.fitIntro.points.map((point) => (
                    <div key={point.title} className="how-compact-row">
                      <span className="how-compact-title">{point.title}</span>
                      <span className="how-compact-text">{point.text}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="how-grid">
                  {site.copy.fitIntro.points.map((point) => (
                    <div key={point.title}>
                      <span className="how-title">{point.title}</span>
                      <span className="how-text">{point.text}</span>
                    </div>
                  ))}
                </div>
              )}
              <span className="cards-label">{site.copy.fitIntro.cardsLabel}</span>
            </div>
            <div
              className="role-grid dcin fade-swap"
              style={{
                ...swapStyle,
                transformOrigin: "50% 0",
              }}
            >
              {fitRoleIds.map((id) => {
                const item = site.fitRoles[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className="fcard"
                    onClick={() => onPick(id)}
                    style={{ ["--c" as string]: item.color }}
                  >
                    <span className="fcard-name">{item.label}</span>
                    {!compact && <span className="fcard-need">{item.need}</span>}
                    <span className="fcard-cta">{site.copy.fitIntro.cardCta}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {selected && role && (
          <div
            className="dcin fade-swap proof"
            style={{
              opacity: fading ? 0 : 1,
              translate: fading ? "0 10px" : "0 0",
              ["--sel" as string]: selected.color,
            }}
          >
            <div className="proof-top">
              <span className="proof-kicker">{selected.kicker}</span>
              <span className="share">
                {!compact && <span>{selected.url}</span>}
                <button type="button" className="copy" onClick={onCopy}>
                  {copied ? site.ui.copied : site.ui.copyLink}
                </button>
                <span className="sr-only" aria-live="polite">
                  {copied ? site.ui.copied : ""}
                </span>
              </span>
            </div>
            {compact ? <h3>{selected.head}</h3> : <h2>{selected.head}</h2>}
            <div className="pts">
              {selected.pts.map((point, index) => (
                <div
                  key={point.n + point.where}
                  className="pt dcin"
                  style={{ animationDelay: `${90 + index * 80}ms` }}
                >
                  <div className="pt-n">{point.n}</div>
                  <div>
                    <p>{point.what}</p>
                    {!compact && <span>{point.where}</span>}
                  </div>
                </div>
              ))}
            </div>
            <p className="deeper">
              {site.ui.goDeeper}{" "}
              <Link href={`/work/${selected.caseId}/`}>{selected.case} →</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
