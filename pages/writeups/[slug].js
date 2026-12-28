import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { meta } from '@/data/config';
import { getAllWriteupSlugs, getWriteupBySlug } from '@/lib/writeups';

function renderInline(text) {
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)<>]+)/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];

    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 mx-0.5 rounded text-sm font-mono bg-gray-100 dark:bg-zinc-900 text-black dark:text-white border border-gray-200 dark:border-zinc-800 break-words"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong
          key={key++}
          className="font-semibold text-black dark:text-white"
        >
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key++} className="italic">
          {renderInline(token.slice(1, -1))}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={key++}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="underline text-black dark:text-white hover:opacity-75 break-words"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      let url = token;
      let trailing = '';
      while (/[.,;:!?]$/.test(url)) {
        trailing = url.slice(-1) + trailing;
        url = url.slice(0, -1);
      }
      parts.push(
        <span key={key++}>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="underline text-black dark:text-white hover:opacity-75 break-all"
          >
            {url}
          </a>
          {trailing}
        </span>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function renderBlock(block, idx) {
  switch (block.type) {
    case 'hr':
      return (
        <hr
          key={idx}
          className="my-8 border-t border-lightText opacity-30"
        />
      );

    case 'heading': {
      if (block.level === 2) {
        return (
          <div key={idx} id={block.id} className="overflow-x-hidden w-full mt-12 mb-4 scroll-mt-8">
            <h2 className="landingSectionTitle max-w-max mx-0 text-left relative md:w-max text-xl">
              {block.text}
            </h2>
          </div>
        );
      }
      if (block.level === 3) {
        return (
          <h3
            key={idx}
            id={block.id}
            className="text-lg font-bold mt-8 mb-3 scroll-mt-8"
          >
            {block.text}
          </h3>
        );
      }
      return (
        <h4
          key={idx}
          id={block.id}
          className="text-base font-bold mt-6 mb-2 scroll-mt-8"
        >
          {block.text}
        </h4>
      );
    }

    case 'paragraph':
      return (
        <p key={idx} className="mb-4 text-base leading-relaxed">
          {block.lines.map((line, lineIdx) => (
            <span key={lineIdx}>
              {renderInline(line)}
              {lineIdx < block.lines.length - 1 && <br />}
            </span>
          ))}
        </p>
      );

    case 'ul':
      return (
        <ul
          key={idx}
          className="mb-5 pl-6 space-y-2 text-base leading-relaxed"
          style={{ listStyleType: 'disc' }}
        >
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(item)}</li>
          ))}
        </ul>
      );

    case 'ol':
      return (
        <ol
          key={idx}
          className="mb-5 pl-6 space-y-2 text-base leading-relaxed"
          style={{ listStyleType: 'decimal' }}
        >
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(item)}</li>
          ))}
        </ol>
      );

    case 'code':
      return (
        <div
          key={idx}
          className="my-6 rounded-xl border border-lightText border-opacity-40 bg-gray-100 dark:bg-zinc-900 overflow-hidden"
        >
          {block.lang && block.lang !== 'text' && (
            <div className="px-4 py-1.5 text-xs uppercase tracking-wider border-b border-lightText border-opacity-25 bg-gray-200 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 font-mono">
              {block.lang}
            </div>
          )}
          <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-gray-900 dark:text-gray-100">
            <code>{block.code}</code>
          </pre>
        </div>
      );

    case 'table': {
      const hasHeaderText = block.header.some((cell) => cell.trim() !== '');
      return (
        <div
          key={idx}
          className="my-6 overflow-x-auto rounded-xl border border-lightText border-opacity-40"
        >
          <table className="w-full text-left border-collapse text-sm">
            {hasHeaderText && (
              <thead>
                <tr className="border-b border-lightText border-opacity-40 bg-gray-100 dark:bg-zinc-900">
                  {block.header.map((cell, cIdx) => (
                    <th
                      key={cIdx}
                      className={`py-3 px-4 font-semibold text-black dark:text-white ${
                        block.alignments[cIdx] === 'right'
                          ? 'text-right'
                          : block.alignments[cIdx] === 'center'
                          ? 'text-center'
                          : 'text-left'
                      }`}
                    >
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="border-b last:border-b-0 border-lightText border-opacity-25"
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-3 px-4 align-top leading-relaxed ${
                        block.alignments[cIdx] === 'right'
                          ? 'text-right'
                          : block.alignments[cIdx] === 'center'
                          ? 'text-center'
                          : 'text-left'
                      }`}
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    default:
      return null;
  }
}

export default function WriteupPage({ writeup }) {
  const { resolvedTheme, setTheme } = useTheme();

  if (!writeup) return null;

  return (
    <>
      <Head>
        <title>
          {writeup.title} — {meta.title}
        </title>
        <meta name="description" content={writeup.subtitle} />
      </Head>
      <div className="p-6 lg:p-20 max-w-4xl m-auto w-full">
        {/* Top bar */}
        <div className="flex flex-row items-center justify-between w-full mb-12">
          <Link href="/">
            <a className="text-sm font-medium dark:text-white text-black hover:opacity-75 transition-opacity">
              ← Back to portfolio
            </a>
          </Link>
          <Image
            src="/static/icons/sun.svg"
            width={28}
            height={28}
            alt="Toggle theme"
            className="cursor-pointer toggleTheme"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          />
        </div>

        {/* Header */}
        <header className="mb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider text-lightText mb-3">
            <span>{writeup.date}</span>
            <span>·</span>
            <span>{writeup.readingTimeMinutes} min read</span>
            {writeup.badge && (
              <>
                <span>·</span>
                <span className="border border-lightText rounded-md px-2 py-0.5 dark:text-white text-black">
                  {writeup.badge}
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold leading-snug mb-3">
            {writeup.title}
          </h1>
          {writeup.subtitle && (
            <p className="text-lg leading-relaxed text-lightText mb-4">
              {writeup.subtitle}
            </p>
          )}
          {writeup.tags && writeup.tags.length > 0 && (
            <div className="flex flex-wrap -m-1 pt-2">
              {writeup.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs border border-lightText rounded-lg m-1 px-2.5 py-0.5 text-lightText"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Table of contents */}
        {writeup.headings && writeup.headings.length > 0 && (
          <nav
            aria-label="Table of contents"
            className="mb-10 p-5 border border-lightText border-opacity-40 rounded-xl"
          >
            <div className="text-xs font-semibold uppercase tracking-wider dark:text-white text-black mb-3">
              Contents
            </div>
            <ul
              className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm"
              style={{ listStyleType: 'none', paddingLeft: 0 }}
            >
              {writeup.headings.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className="hover:text-black dark:hover:text-white transition-colors"
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Article body */}
        <article className="writeup-article">
          {writeup.blocks.map((block, idx) => renderBlock(block, idx))}
        </article>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-lightText border-opacity-30 flex items-center justify-between">
          <Link href="/">
            <a className="text-sm font-medium dark:text-white text-black hover:opacity-75 transition-opacity">
              ← Back to portfolio
            </a>
          </Link>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-sm text-lightText hover:text-black dark:hover:text-white transition-colors"
          >
            Back to top ↑
          </a>
        </footer>
      </div>
    </>
  );
}

export async function getStaticPaths() {
  const slugs = getAllWriteupSlugs();
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: false
  };
}

export async function getStaticProps({ params }) {
  const writeup = getWriteupBySlug(params.slug);
  if (!writeup) {
    return { notFound: true };
  }
  return {
    props: {
      writeup
    }
  };
}
