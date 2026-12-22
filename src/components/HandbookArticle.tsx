import Link from "next/link";
import type { ReactNode } from "react";
import {
  chapterIndex,
  handbookFor,
  type HandbookBlock,
  type HandbookEdition,
  type RichPart,
} from "@/lib/handbook";

function partsOf(text: string | RichPart[]): RichPart[] {
  if (typeof text === "string") return [{ text, href: null, bold: false, italic: false }];
  return text;
}

function RichText({ text }: { text: string | RichPart[] }) {
  return (
    <>
      {partsOf(text).map((part, index) => {
        let node: ReactNode = part.text;
        if (part.bold) node = <strong>{node}</strong>;
        if (part.italic) node = <em>{node}</em>;
        if (part.href) {
          const external = part.href.startsWith("http") || part.href.startsWith("mailto:");
          node = external ? (
            <a href={part.href} {...(part.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {node}
            </a>
          ) : (
            <a href={part.href}>{node}</a>
          );
        }
        return <span key={index}>{node}</span>;
      })}
    </>
  );
}

function Block({ block }: { block: HandbookBlock }) {
  if (block.type === "hr") return <hr className="handbook-rule" />;
  if (block.type === "image") {
    const caption = block.caption?.length ? <figcaption><RichText text={block.caption} /></figcaption> : null;
    return (
      <figure className="handbook-figure">
        <img src={block.src} alt={block.alt} />
        {caption}
      </figure>
    );
  }
  if (block.type === "ul" || block.type === "ol") {
    const List = block.type;
    return (
      <List className="handbook-list">
        {block.items.map((item, index) => {
          const text = typeof item === "string" ? item : item.text;
          const children = typeof item === "string" ? [] : item.children ?? [];
          return (
            <li key={index}>
              <RichText text={text} />
              {children.length > 0 ? (
                <ul>
                  {children.map((child, childIndex) => (
                    <li key={childIndex}>
                      <RichText text={child} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </List>
    );
  }
  if (block.type === "h2") return <h2><RichText text={block.text} /></h2>;
  if (block.type === "h3") return <h3><RichText text={block.text} /></h3>;
  if (block.type === "h4") return <h4><RichText text={block.text} /></h4>;
  if (block.type === "quote") return <blockquote><RichText text={block.text} /></blockquote>;
  if (block.type === "callout") {
    return (
      <p className="handbook-callout">
        <RichText text={block.text} />
      </p>
    );
  }
  if (block.type === "p") {
    return (
      <p>
        <RichText text={block.text} />
      </p>
    );
  }
  return null;
}

export function HandbookShell({
  edition,
  chapter = false,
  children,
}: {
  edition?: HandbookEdition;
  chapter?: boolean;
  children: ReactNode;
}) {
  const toContents = Boolean(chapter && edition);
  const backHref = toContents ? `/handbook/${edition}/` : "/#lab";
  return (
    <div className="case-shell handbook-shell">
      <a className="skip-to-main" href="#main-content">
        Skip to main content
      </a>
      <header className="case-bar">
        <Link className="back" href={backHref}>
          {toContents ? (
            <>
              <span className="back-desktop">← Back to contents</span>
              <span className="back-mobile">← Contents</span>
            </>
          ) : (
            <>
              <span className="back-desktop">← Back to the lab</span>
              <span className="back-mobile">← Lab</span>
            </>
          )}
        </Link>
        <nav className="case-tabs" aria-label="Handbook editions">
          <Link href="/handbook/v1/" aria-current={edition === "v1" ? "page" : undefined}>
            v1 · pre-AI
          </Link>
          <Link href="/handbook/v2/" aria-current={edition === "v2" ? "page" : undefined}>
            v2 · after AI
          </Link>
        </nav>
      </header>
      <main id="main-content">{children}</main>
    </div>
  );
}

export function EditionCallout({ edition }: { edition: HandbookEdition }) {
  if (edition === "v1") {
    return (
      <img
        className="handbook-soon"
        src="/assets/handbook/handbook-v2-coming-soon.png"
        width={3200}
        height={1280}
        alt="Coming soon. A new edition is on its way. Product Development Handbook II: how product teams work after AI, when every role starts to merge into one builder."
      />
    );
  }
  return (
    <p className="handbook-edition handbook-edition-draft" role="note">
      This is a draft of the post-AI edition. It rewrites the same handbook for teams where the specialist roles merge
      and people work with AI. <Link href="/handbook/v1/">Read the pre-AI edition →</Link>
    </p>
  );
}

export function HandbookIndex({ edition }: { edition: HandbookEdition }) {
  const handbook = handbookFor(edition);
  return (
    <HandbookShell edition={edition}>
      <article className="handbook-article">
        <p className="case-kicker">{edition === "v1" ? "Product Development Handbook · v1" : "Product Development Handbook · v2 draft"}</p>
        <h1>{handbook.title}</h1>
        <EditionCallout edition={edition} />
        <p className="handbook-dek">
          {edition === "v1"
            ? "The pre-AI edition, for teams of specialists. These are the chapters from the existing handbook."
            : handbook.dek}
        </p>
        {edition === "v2" ? (
          <div className="handbook-body">
            {handbook.chapters[0]?.blocks.map((block, blockIndex) => (
              <Block block={block} key={blockIndex} />
            ))}
          </div>
        ) : null}
        <ol className="handbook-toc">
          {handbook.chapters.map((chapter, index) => (
            <li key={chapter.slug}>
              <Link href={`/handbook/${edition}/${chapter.slug}/`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {chapter.title}
              </Link>
            </li>
          ))}
        </ol>
      </article>
    </HandbookShell>
  );
}

export function HandbookChapterPage({ edition, slug }: { edition: HandbookEdition; slug: string }) {
  const handbook = handbookFor(edition);
  const index = chapterIndex(edition, slug);
  const chapter = handbook.chapters[index];
  const prev = handbook.chapters[index - 1];
  const next = handbook.chapters[index + 1];
  if (!chapter) return null;

  return (
    <HandbookShell edition={edition} chapter>
      <article className="handbook-article">
        <p className="case-kicker">
          {handbook.title} · {edition === "v1" ? "v1 pre-AI" : "v2 draft"} · {String(index + 1).padStart(2, "0")}
        </p>
        <h1>{chapter.title}</h1>
        <EditionCallout edition={edition} />
        <nav className="handbook-chapter-nav" aria-label="Chapters">
          {handbook.chapters.map((item) => (
            <Link
              key={item.slug}
              href={`/handbook/${edition}/${item.slug}/`}
              aria-current={item.slug === slug ? "page" : undefined}
            >
              {item.title}
            </Link>
          ))}
        </nav>
        <div className="handbook-body">
          {chapter.blocks.map((block, blockIndex) => (
            <Block block={block} key={blockIndex} />
          ))}
        </div>
        <nav className="handbook-pager" aria-label="Adjacent chapters">
          {prev ? <Link href={`/handbook/${edition}/${prev.slug}/`}>← {prev.title}</Link> : <span />}
          {next ? <Link href={`/handbook/${edition}/${next.slug}/`}>{next.title} →</Link> : <Link href={`/handbook/${edition}/`}>Back to contents →</Link>}
        </nav>
      </article>
    </HandbookShell>
  );
}
