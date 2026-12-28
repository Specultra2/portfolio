import Contact from '@/components/Contact';
import Head from 'next/head';
import Hero from '@/components/Hero';
import Projects from '@/components/Projects';
import Stack from '@/components/Stack';
import Writeups from '@/components/Writeups';
import { meta } from '@/data/config';

export default function Index() {
  return (
    <>
      <Head>
        <title>{meta.title}</title>
        <meta name="description" content={meta.description} />
      </Head>
      <div className="p-6 lg:p-20 max-w-4xl m-auto w-full">
        <Hero />
        <div className="p-0 space-y-10">
          <Writeups />
          <Projects />
          <Stack />
          <Contact />
        </div>
      </div>
    </>
  );
}
