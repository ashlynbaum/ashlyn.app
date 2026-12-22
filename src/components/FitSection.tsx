"use client";

import Link from "next/link";
import { site, type FitRoleId } from "@/lib/site";

type Props = {
  role: FitRoleId | null;
  fading: boolean;
  copied: boolean;
  compact?: boolean;
  onPick: (role: FitRoleId | null) => void;
  onCopy: () => void;
};

const order = site.fitQuestion.order as FitRoleId[];

export function FitSection({ role, fading, compact, onPick }: Props) {
  const selectedId = role ?? (site.fitQuestion.default as FitRoleId);
  const selected = site.fitRoles[selectedId];
  const headingId = compact ? "fit-hm" : "fit-h";

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = order.indexOf(selectedId);
    let next = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % order.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + order.length) % order.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    if (next < 0) return;
    event.preventDefault();
    onPick(order[next]);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]");
    buttons[next]?.focus();
  };

  return (
    <div className={compact ? "fit-screen-inner fit-compact fit-question" : "fit-inner fit-question"}>
      <div className="fit-q-head">
        <div>
          <p className="fit-q-kicker">{site.copy.fitIntro.heading}</p>
          <h2 id={headingId}>{site.fitQuestion.title}</h2>
        </div>
        <p className="fit-q-line">{site.fitQuestion.line}</p>
      </div>

      <div className="fit-keys" role="radiogroup" aria-label={site.fitQuestion.title} onKeyDown={onKey}>
        {order.map((id) => {
          const item = site.fitRoles[id];
          const on = id === selectedId;
          return (
            <button
              key={id}
              type="button"
              className={on ? "fit-key is-on" : "fit-key"}
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onPick(id)}
              style={{ ["--c" as string]: item.color }}
            >
              <span className="fit-key-dot" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className="fit-answer"
        key={selectedId}
        style={{
          opacity: fading ? 0 : 1,
          ["--sel" as string]: selected.color,
        }}
      >
        <div className="fit-answer-main">
          <div>
            <p className="fit-answer-kicker">{selected.kicker}</p>
            {compact ? <h3>{selected.head}</h3> : <p className="fit-answer-head">{selected.head}</p>}
          </div>
          <Link className="fit-case" href={`/work/${selected.caseId}/`}>
            <span>
              <span className="fit-case-kicker">Case study</span>
              <span className="fit-case-title">{selected.case}</span>
            </span>
            <span className="fit-case-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
        <div className="fit-proofs">
          {selected.pts.map((point) => (
            <div className="fit-proof" key={point.n + point.where}>
              <span className="fit-proof-n">{point.n}</span>
              <span>
                <span className="fit-proof-what">{point.what}</span>
                <span className="fit-proof-where">{point.where}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="fit-share">Share this view: {selected.url}</p>
    </div>
  );
}
