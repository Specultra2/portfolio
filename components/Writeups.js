import Link from 'next/link';
import { writeups } from '@/data/config';

export default function Writeups() {
  return (
    <div>
      <div className="overflow-x-hidden w-full">
        <h2 className="landingSectionTitle max-w-max mx-0 text-left relative mb-4 md:w-max">
          {writeups.title}
        </h2>
      </div>
      <p className="text-lg">{writeups.desc}</p>
      <div className="mt-8">
        {writeups.items.map((item) => (
          <Link key={item.slug} href={`/writeups/${item.slug}`}>
            <a className="block p-6 border border-lightText rounded-xl mb-4 hover:border-black dark:hover:border-white transition-colors duration-300">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs uppercase tracking-wider text-lightText">
                  {item.date} · {item.readTime}
                </span>
                {item.badge && (
                  <span className="text-xs border border-lightText rounded-md px-2 py-0.5 dark:text-white text-black">
                    {item.badge}
                  </span>
                )}
              </div>
              <h3 className="mb-2">{item.title}</h3>
              <p className="text-base">{item.description}</p>
              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap -m-1 pt-4">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs border border-lightText rounded-lg m-1 px-2.5 py-0.5 text-lightText"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="pt-4 text-sm font-medium dark:text-white text-black">
                Read write-up →
              </div>
            </a>
          </Link>
        ))}
      </div>
    </div>
  );
}
