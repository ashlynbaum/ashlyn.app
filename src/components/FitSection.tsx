"use client";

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
    <div className={compact ? "fit-screen-inner" : "fit-inner"} style={compact ? { padding: 0, position: "relative", background: "transparent" } : undefined}>
      <h2 id={compact ? "fit-hm" : "fit-h"} style={compact ? { margin: "8px 0 0", fontWeight: 800, fontSize: 30, letterSpacing: "-.03em", lineHeight: 1 } : undefined}>
        {site.copy.fitIntro.heading}
      </h2>

      {selected && (
        <div
          className="tablist"
          role="tablist"
          aria-labelledby={compact ? "fit-hm" : "fit-h"}
          onKeyDown={onTabKey}
          style={compact ? { gap: 18, marginTop: 12, overflowX: "auto", scrollbarWidth: "none" } : undefined}
        >
          {tabs.map((id, index) => {
            const on = role === id;
            const color = id ? site.fitRoles[id].color : "#D4D4D4";
            return (
              <button
                key={id ?? "overview"}
                className="tab dctab"
                role="tab"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onClick={() => onPick(id)}
                style={{
                  ["--c" as string]: color,
                  animationDelay: `${(compact ? index : index) * 45}ms`,
                  flex: compact ? "none" : undefined,
                  height: compact ? 44 : 52,
                  fontSize: compact ? 14 : 18,
                }}
              >
                {id ? site.fitRoles[id].label : site.ui.overview}
              </button>
            );
          })}
        </div>
      )}

      <div className="panel" role="tabpanel" aria-label={selected ? selected.label : site.ui.overview} style={compact ? { marginTop: 14 } : undefined}>
        {!selected && (
          <>
            <div className="dcin fade-swap" style={swapStyle}>
              <p className="lede" style={compact ? { margin: "0 0 12px", fontSize: 14, lineHeight: 1.45, maxWidth: "none" } : undefined}>
                {site.copy.fitIntro.lede}
              </p>
              {compact ? (
                site.copy.fitIntro.points.map((point) => (
                  <div key={point.title} style={{ display: "flex", gap: 10, padding: "7px 0", borderTop: "1px solid var(--line)", fontSize: 12, lineHeight: 1.35 }}>
                    <span style={{ flex: "none", width: 108, fontWeight: 800 }}>{point.title}</span>
                    <span style={{ color: "var(--text2)" }}>{point.text}</span>
                  </div>
                ))
              ) : (
                <div className="how-grid">
                  {site.copy.fitIntro.points.map((point) => (
                    <div key={point.title}>
                      <span className="kicker">{point.kicker}</span>
                      <span className="how-title">{point.title}</span>
                      <span className="how-text">{point.text}</span>
                    </div>
                  ))}
                </div>
              )}
              <span className="cards-label" style={compact ? { marginTop: 14, fontSize: 10 } : undefined}>
                {site.copy.fitIntro.cardsLabel}
              </span>
            </div>
            <div
              className="role-grid dcin fade-swap"
              style={{
                ...swapStyle,
                transformOrigin: "50% 0",
                marginTop: compact ? 10 : 0,
                gridTemplateColumns: compact ? "repeat(2, minmax(0, 1fr))" : undefined,
                gap: compact ? 10 : 16,
              }}
            >
              {fitRoleIds.map((id) => {
                const item = site.fitRoles[id];
                return (
                  <button
                    key={id}
                    className="fcard"
                    onClick={() => onPick(id)}
                    style={{
                      ["--c" as string]: item.color,
                      borderTopWidth: compact ? 3 : 4,
                      borderRadius: compact ? 12 : 16,
                      padding: compact ? 12 : 22,
                    }}
                  >
                    <span className="fcard-name" style={compact ? { fontSize: 18, marginBottom: 8 } : undefined}>{item.label}</span>
                    {!compact && <span className="fcard-need">{item.need}</span>}
                    <span className="fcard-cta" style={compact ? { marginTop: 6, fontSize: 10 } : undefined}>{site.copy.fitIntro.cardCta}</span>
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
              borderLeftColor: selected.color,
              ...(compact
                ? { border: 0, borderLeft: `4px solid ${selected.color}`, borderRadius: 0, background: "transparent", padding: "2px 0 0 14px" }
                : {}),
            }}
          >
            <div className="proof-top" style={compact ? { gap: 10, marginBottom: 0 } : undefined}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: compact ? 10 : 13, color: selected.color }}>{selected.kicker}</span>
              <span className="share">
                {!compact && <span>{selected.url}</span>}
                <button className="copy" onClick={onCopy} style={compact ? { height: 32, padding: "0 10px", fontSize: 10 } : undefined}>
                  {copied ? site.ui.copied : site.ui.copyLink}
                </button>
              </span>
            </div>
            {compact ? (
              <h3 style={{ margin: "10px 0 16px", fontWeight: 800, fontSize: 24, lineHeight: 1.05, letterSpacing: "-.03em" }}>{selected.head}</h3>
            ) : (
              <h2>{selected.head}</h2>
            )}
            <div className="pts" style={compact ? { display: "block" } : undefined}>
              {selected.pts.map((point, index) => (
                <div
                  key={point.n + point.where}
                  className="pt dcin"
                  style={
                    compact
                      ? { display: "grid", gridTemplateColumns: "68px minmax(0, 1fr)", gap: 10, padding: "10px 0", borderTop: "1px solid var(--line)", animationDelay: `${90 + index * 80}ms` }
                      : { animationDelay: `${90 + index * 80}ms` }
                  }
                >
                  <div className="pt-n" style={compact ? { fontSize: 22 } : undefined}>{point.n}</div>
                  <div>
                    <p style={compact ? { margin: 0, fontSize: 12.5, lineHeight: 1.4 } : undefined}>{point.what}</p>
                    {!compact && <span>{point.where}</span>}
                  </div>
                </div>
              ))}
            </div>
            <p className="deeper" style={compact ? { marginTop: 10 } : undefined}>
              {site.ui.goDeeper}{" "}
              <a href={`/work/${selected.caseId}/`}>
                {selected.case} →
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
