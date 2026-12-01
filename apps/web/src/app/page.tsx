
import Image from "next/image";
import Link from "next/link";

const navigation = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#about" },
  { label: "WORK", href: "#work" },
  { label: "CONTACT", href: "#contact" },
];

export default function Home() {
  return (
    <main
      id="home"
      className="min-h-screen overflow-hidden bg-[#05070D] text-white"
    >
      <header className="fixed left-0 top-0 z-50 w-full px-6 py-6 md:px-12">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="#home" className="text-xl font-black tracking-[0.2em]">
            SATADEEP<span className="text-blue-500">.</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-xs tracking-[0.18em] text-gray-400 transition hover:text-blue-400"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <Link
            href="#contact"
            className="rounded-full border border-blue-500/60 px-5 py-2 text-xs tracking-widest transition hover:bg-blue-500"
          >
            LET'S TALK ↗
          </Link>
        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="relative flex min-h-screen items-center px-6 pt-28 md:px-12">
        <div className="pointer-events-none absolute right-[-10%] top-[10%] h-[550px] w-[550px] rounded-full bg-blue-600/20 blur-[150px]" />

        {/* Hero Portrait */}
        <div className="pointer-events-none absolute inset-y-0 right-[-8%] hidden w-[85%] md:block">
          <Image
            src="/images/hero-portrait.png"
            alt="Satadeep Roy cinematic portrait"
            fill
            priority
            sizes="(max-width: 1200px) 60vw, 68vw"
            className="object-contain object-right-bottom"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D] via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#05070D] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="max-w-3xl">
            <p className="mb-8 text-xs tracking-[0.4em] text-blue-400">
              FILMMAKER · EDITOR · VISUAL STORYTELLER
            </p>

            <h1 className="text-5xl font-black leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">
              I CREATE.
              <br />
              I EXPERIMENT.
              <br />
              <span className="text-blue-500">I TELL STORIES.</span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-8 text-gray-400 md:text-lg">
              Transforming imagination into visual experiences through
              filmmaking, editing, design and technology.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="#work"
                className="rounded-full bg-blue-600 px-8 py-4 text-sm font-semibold transition hover:bg-blue-500"
              >
                EXPLORE MY WORK ↗
              </Link>

              <Link
                href="#about"
                className="rounded-full border border-white/20 px-8 py-4 text-sm transition hover:border-blue-400"
              >
                DISCOVER MY STORY
              </Link>
            </div>

            <div className="mt-24 flex items-center gap-4 text-xs tracking-[0.3em] text-gray-500">
              <span className="h-px w-12 bg-blue-500" />
              SCROLL TO EXPLORE
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="border-t border-white/10 px-6 py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs tracking-[0.3em] text-blue-400">01 / ABOUT</p>
          <h2 className="mt-6 text-4xl font-bold md:text-6xl">
            Creativity has no boundaries.
          </h2>
          <p className="mt-6 max-w-2xl leading-8 text-gray-400">
            I am Satadeep Roy, a filmmaker, editor and creative designer
            exploring the intersection of storytelling, visual art and
            technology.
          </p>
        </div>
      </section>

      {/* WORK */}
      <section id="work" className="border-t border-white/10 px-6 py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs tracking-[0.3em] text-blue-400">
            02 / SELECTED WORK
          </p>
          <h2 className="mt-6 text-4xl font-bold md:text-6xl">
            Stories worth watching.
          </h2>
          <p className="mt-6 text-gray-400">
            My filmmaking, editing and visual experiments will live here.
          </p>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="border-t border-white/10 px-6 py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs tracking-[0.3em] text-blue-400">
            03 / CONTACT
          </p>
          <h2 className="mt-6 text-4xl font-bold md:text-6xl">
            Have a story to create?
          </h2>
          <a
            href="mailto:roysatadip2@gmail.com"
            className="mt-8 inline-block text-lg text-blue-400 hover:text-blue-300"
          >
            roysatadip2@gmail.com ↗
          </a>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs tracking-widest text-gray-500">
        © 2026 SATADEEP ROY. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
