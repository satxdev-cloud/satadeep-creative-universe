
import Image from "next/image";
import Link from "next/link";

const navigation = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#about" },
  { label: "WORK", href: "#work" },
  { label: "CONTACT", href: "#contact" },
];

const skills = [
  "3D ANIMATION",
  "VIDEO EDITING",
  "FILMMAKING",
  "MOTION GRAPHICS",
  "GRAPHIC DESIGN",
  "VISUAL EFFECTS",
  "PHOTOGRAPHY",
  "COLOR GRADING",
  "AI CONTENT CREATION",
  "SOUND DESIGN",
];

const videos = [
  {
    id: "b6YDt2T-jv4",
    title: "Sabyasachi & Pampa",
    category: "FEATURED FILM",
    description: "A cinematic anniversary film celebrating love and togetherness.",
    number: "01",
  },
  {
    id: "L9439vfVX1s",
    title: "Indranil & Kabita",
    category: "CREATIVE PROJECT",
    description: "A beautifully designed wedding invitation video.",
    number: "02",
  },
  {
    id: "UFhUwUCO6Pk",
    title: "Jayanta & Sampurna",
    category: "VISUAL STORY",
    description: "A cinematic pre-wedding visual story.",
    number: "03",
  },
  {
    id: "GbCEfQE_7Aw",
    title: "Sampurna Birthday",
    category: "VIDEO EDITING",
    description: "A colourful birthday celebration video.",
    number: "04",
  },
];

export default function Home() {
  return (
    <main
      id="home"
      className="min-h-screen overflow-hidden bg-[#05070D] text-white"
    >
      {/* NAVIGATION */}
      <header className="fixed left-0 top-0 z-50 w-full bg-[#05070D]/90 px-4 py-4 backdrop-blur-md md:bg-transparent md:px-12 md:py-6 md:backdrop-blur-none">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="#home"
            className="text-base font-black tracking-[0.18em] sm:text-lg md:text-xl"
          >
            SATADEEP<span className="text-blue-500">.</span>
          </Link>

          {/* Desktop Navigation */}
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

          {/* Desktop Contact Button */}
          <Link
            href="#contact"
            className="hidden rounded-full border border-blue-500/60 px-5 py-2 text-xs tracking-widest transition hover:bg-blue-500 md:block"
          >
            LET'S TALK ↗
          </Link>

          {/* Mobile Menu */}
          <details className="relative md:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-4 py-2.5 text-[11px] font-semibold tracking-widest text-white [&::-webkit-details-marker]:hidden">
              MENU
              <span className="text-blue-400">☰</span>
            </summary>

            <div className="absolute right-0 top-14 flex w-56 flex-col gap-5 rounded-xl border border-white/10 bg-[#080B14] p-5 shadow-2xl">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-xs tracking-[0.18em] text-gray-300 transition hover:text-blue-400"
                >
                  {item.label}
                </Link>
              ))}

              <Link
                href="#contact"
                className="rounded-full border border-blue-500/60 px-4 py-2 text-center text-xs tracking-widest transition hover:bg-blue-500"
              >
                LET'S TALK ↗
              </Link>
            </div>
          </details>
        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden px-5 pb-12 pt-24 sm:px-6 sm:pt-20 md:px-12 md:pb-0 md:pt-36">
        {/* CINEMATIC BACKGROUND */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_74%_12%,rgba(0,119,255,0.30),transparent_42%),linear-gradient(115deg,#05070D_0%,#05070D_43%,#07152B_100%)]" />

        <div className="pointer-events-none absolute right-[-10%] top-[-12%] -z-10 h-[650px] w-[650px] rounded-full bg-blue-600/20 blur-[160px]" />

        {/* MOBILE CINEMATIC PORTRAIT BACKGROUND */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden md:hidden">
          <Image
            src="/images/hero-portrait.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_20%] opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05070D]/45 via-[#05070D]/65 to-[#05070D]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/55 via-transparent to-[#05070D]/45" />
        </div>

        {/* RIGHT-ALIGNED FULL HEIGHT PORTRAIT */}
        <div className="pointer-events-none absolute right-0 top-[-110px] bottom-0 -z-10 hidden w-[78%] overflow-hidden md:block">
          <Image
            src="/images/hero-portrait.png"
            alt="Satadeep Roy cinematic portrait"
            fill
            priority
            sizes="78vw"
            className="object-cover object-[0%_center]"
          />

          {/* LEFT SIDE DARK GRADIENT */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D] via-[#05070D]/55 to-transparent" />

          {/* BOTTOM FADE */}
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#05070D] via-[#05070D]/30 to-transparent" />

          {/* TOP FADE */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#05070D]/40 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="max-w-3xl">
            <p className="mb-6 max-w-full text-[10px] tracking-[0.22em] text-blue-400 sm:mb-8 sm:text-xs sm:tracking-[0.4em]">
              FILMMAKER · EDITOR · VISUAL STORYTELLER
            </p>

            <h1 className="text-[clamp(2.65rem,10vw,3.5rem)] font-black leading-[1.04] tracking-tight sm:text-7xl lg:text-8xl">
              I CREATE.
              <br />
              I EXPERIMENT.
              <br />
              <span className="text-blue-500">I TELL STORIES.</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-gray-400 sm:mt-8 sm:text-base sm:leading-8 md:text-lg">
              Transforming imagination into visual experiences through
              filmmaking, editing, design and technology.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:gap-4">
              <Link
                href="#work"
                className="inline-flex w-full items-center justify-center rounded-full bg-blue-600 px-6 py-3.5 text-center text-xs font-semibold transition hover:bg-blue-500 sm:w-auto sm:px-8 sm:py-4 sm:text-sm"
              >
                EXPLORE MY WORK ↗
              </Link>

              <Link
                href="#about"
                className="inline-flex w-full items-center justify-center rounded-full border border-white/20 px-6 py-3.5 text-center text-xs transition hover:border-blue-400 sm:w-auto sm:px-8 sm:py-4 sm:text-sm"
              >
                DISCOVER MY STORY
              </Link>
            </div>

            <div className="mt-16 flex items-center gap-4 text-[10px] tracking-[0.25em] text-gray-500 sm:mt-24 sm:text-xs sm:tracking-[0.3em]">
              <span className="h-px w-12 bg-blue-500" />
              SCROLL TO EXPLORE
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="relative border-t border-white/10 px-6 py-28 md:px-12"
      >
        <div className="pointer-events-none absolute left-[-10%] top-20 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs tracking-[0.4em] text-blue-400">
                01 / ABOUT ME
              </p>

              <h2 className="mt-6 text-5xl font-black tracking-tight md:text-7xl">
                BEHIND THE
                <br />
                <span className="text-blue-500">CREATION.</span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-gray-400">
              A creative mind driven by storytelling, technology and the
              endless possibilities of visual communication.
            </p>
          </div>

          <div className="mt-20 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 transition duration-500 hover:border-blue-500/40 md:p-12">
              <p className="text-xs tracking-[0.3em] text-blue-400">
                WHO AM I?
              </p>

              <h3 className="mt-8 text-3xl font-bold leading-tight md:text-4xl">
                Hello, I'm Satadeep Roy.
                <span className="text-blue-500"> A storyteller at heart.</span>
              </h3>

              <p className="mt-8 text-base leading-8 text-gray-400">
                I am a filmmaker, video editor and creative designer
                passionate about transforming ideas into meaningful
                visual experiences.
              </p>

              <p className="mt-5 text-base leading-8 text-gray-400">
                My creative journey explores the intersection of filmmaking,
                animation, design and emerging technology. I enjoy
                experimenting with new visual techniques and building
                stories that connect with people.
              </p>

              <div className="mt-10 flex flex-wrap gap-3">
                <span className="rounded-full border border-blue-500/30 px-5 py-2 text-xs tracking-widest text-blue-300">
                  VISUAL STORYTELLING
                </span>

                <span className="rounded-full border border-white/10 px-5 py-2 text-xs tracking-widest text-gray-300">
                  CREATIVE THINKING
                </span>

                <span className="rounded-full border border-white/10 px-5 py-2 text-xs tracking-widest text-gray-300">
                  EXPERIMENTATION
                </span>
              </div>
            </div>

            <div className="relative flex min-h-[350px] flex-col justify-between overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-950/60 to-[#080B14] p-8 md:p-10">
              <div className="absolute -right-10 -top-10 h-60 w-60 rounded-full bg-blue-500/20 blur-[90px]" />

              <p className="relative text-xs tracking-[0.3em] text-blue-400">
                MY CREATIVE PHILOSOPHY
              </p>

              <div className="relative">
                <span className="text-6xl font-black text-blue-500">“</span>

                <h3 className="text-3xl font-bold leading-tight md:text-4xl">
                  Every frame has a story.
                  Every story deserves a vision.
                </h3>
              </div>

              <p className="relative mt-8 text-xs tracking-[0.25em] text-gray-400">
                THINK DIFFERENTLY. CREATE FEARLESSLY.
              </p>
            </div>
          </div>

          {/* SKILLS */}
          <div className="mt-28">
            <p className="text-xs tracking-[0.3em] text-blue-400">
              WHAT I DO
            </p>

            <h3 className="mt-5 text-4xl font-bold md:text-5xl">
              My Creative Toolkit.
            </h3>

            <p className="mt-5 max-w-xl leading-7 text-gray-400">
              A combination of creative disciplines that help me bring
              ideas to life.
            </p>

            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((skill, index) => (
                <div
                  key={skill}
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:bg-blue-500/[0.06]"
                >
                  <div className="flex items-center gap-5">
                    <span className="text-xs text-blue-500">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="text-sm font-semibold tracking-wider text-gray-300 transition group-hover:text-white">
                      {skill}
                    </span>
                  </div>

                  <span className="text-blue-500 opacity-0 transition group-hover:opacity-100">
                    ↗
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* EDUCATION */}
          <div className="mt-28 grid gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs tracking-[0.3em] text-blue-400">
                EDUCATION
              </p>

              <h3 className="mt-5 text-4xl font-bold md:text-5xl">
                Learning never stops.
              </h3>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 transition hover:border-blue-500/40 md:p-10">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs tracking-widest text-blue-400">
                  2023 — 2026
                </span>

                <span className="rounded-full border border-blue-500/30 px-4 py-1 text-[10px] tracking-widest text-blue-300">
                  BACHELOR'S
                </span>
              </div>

              <h4 className="mt-8 text-2xl font-bold">
                B.Sc. in Animation & Digital Filmmaking
              </h4>

              <p className="mt-4 text-sm leading-7 text-gray-400">
                Institute of Management Studies (IMS), Kolkata
              </p>

              <div className="mt-8 h-px w-full bg-white/10" />

              <p className="mt-6 text-xs tracking-[0.2em] text-gray-500">
                ANIMATION · FILMMAKING · DIGITAL MEDIA
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED WORK */}
      <section
        id="work"
        className="relative overflow-hidden border-t border-white/10 px-6 py-28 md:px-12"
      >
        <div className="pointer-events-none absolute left-[-10%] top-20 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />

        <div className="pointer-events-none absolute bottom-0 right-[-10%] h-96 w-96 rounded-full bg-purple-600/10 blur-[130px]" />

        <div className="relative mx-auto max-w-7xl">
          <p className="text-xs tracking-[0.4em] text-blue-400">
            02 / SELECTED WORK
          </p>

          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="text-5xl font-black tracking-tight md:text-7xl">
              WATCH MY
              <br />
              <span className="text-blue-500">CREATIONS.</span>
            </h2>

            <p className="max-w-md text-sm leading-7 text-gray-400">
              Films, edits and visual experiments.
              A collection of stories told through my lens.
            </p>
          </div>

          <div className="mt-16 grid gap-7 md:grid-cols-2">
            {videos.map((video) => (
              <a
                key={video.id}
                href={`https://www.youtube.com/watch?v=${video.id}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch ${video.title} on YouTube`}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-3 shadow-2xl shadow-blue-950/10 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-blue-400/60 hover:bg-blue-500/[0.06]"
              >
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#101827]">
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                    alt={`${video.title} YouTube thumbnail`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />

                  <span className="absolute left-5 top-5 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[10px] tracking-[0.2em] text-white backdrop-blur-xl">
                    {video.category}
                  </span>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-white/20 text-2xl text-white shadow-lg backdrop-blur-xl transition duration-500 group-hover:scale-125 group-hover:bg-blue-600/80">
                      ▶
                    </div>
                  </div>

                  <span className="absolute bottom-5 left-5 text-xs tracking-[0.3em] text-white/80">
                    VIDEO {video.number}
                  </span>

                  <span className="absolute bottom-5 right-5 rounded-full bg-red-600 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white">
                    YOUTUBE ↗
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 px-4 py-5">
                  <div>
                    <h3 className="text-xl font-bold text-white transition group-hover:text-blue-400">
                      {video.title}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-gray-400">
                      {video.description}
                    </p>

                    <p className="mt-3 text-[10px] tracking-[0.2em] text-blue-400">
                      WATCH PROJECT ↗
                    </p>
                  </div>

                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-lg text-blue-400 transition duration-300 group-hover:rotate-45 group-hover:border-blue-400 group-hover:bg-blue-500/20">
                    ↗
                  </span>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-16 border-t border-white/10 pt-10 text-center">
            <p className="text-sm text-gray-400">
              Every frame tells a story. Every creation leaves a mark.
            </p>

            <p className="mt-3 text-xs tracking-[0.3em] text-blue-400">
              MORE CREATIONS COMING SOON.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section
        id="contact"
        className="border-t border-white/10 px-6 py-28 md:px-12"
      >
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

          <div className="mt-12">
            <p className="text-xs tracking-[0.3em] text-blue-400">
              CONNECT WITH ME
            </p>
            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400">
              Follow my work, explore my portfolio, or get in touch.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {[
                {
                  name: "Instagram",
                  href: "https://www.instagram.com/satadeep_xd?bqrl=czh5eWd1bGRjOTFn",
                  logo: "https://cdn.simpleicons.org/instagram/E4405F",
                },
                {
                  name: "WhatsApp",
                  href: "https://wa.me/917679752971",
                  logo: "https://cdn.simpleicons.org/whatsapp/25D366",
                },
                {
                  name: "Gmail",
                  href: "mailto:roysatadip2@gmail.com",
                  logo: "https://cdn.simpleicons.org/gmail/EA4335",
                },
                {
                  name: "Facebook",
                  href: "https://www.facebook.com/share/1CzFBYXLZt/",
                  logo: "https://cdn.simpleicons.org/facebook/1877F2",
                },
                {
                  name: "YouTube",
                  href: "https://www.youtube.com/channel/UCx7ohrPNHpO_3nteBZjvpWg",
                  logo: "https://cdn.simpleicons.org/youtube/FF0033",
                },
                {
                  name: "LinkedIn",
                  href: "https://www.linkedin.com/in/satadeep-roy/",
                  logo: "https://cdn.simpleicons.org/linkedin/0A66C2",
                },
                {
                  name: "Behance",
                  href: "https://www.behance.net/satadeeproy",
                  logo: "https://cdn.simpleicons.org/behance/1769FF",
                },
              ].map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={social.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  aria-label={`Open SATADEEP ROY on ${social.name}`}
                  className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 transition duration-300 hover:-translate-y-1 hover:border-blue-400/50 hover:bg-blue-500/[0.07] hover:shadow-[0_0_24px_rgba(59,130,246,0.12)]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
                    <img
                      src={social.logo}
                      alt=""
                      loading="lazy"
                      className="h-5 w-5 object-contain"
                    />
                  </span>
                  <span className="text-sm font-semibold text-gray-300 transition group-hover:text-white">
                    {social.name}
                  </span>
                  <span className="ml-auto text-blue-400 opacity-0 transition group-hover:opacity-100">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs tracking-widest text-gray-500">
        © 2026 SATADEEP ROY. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
