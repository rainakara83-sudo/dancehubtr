import Link from "next/link"
import { site } from "../content/site"
import BeklemeFormu from "@/components/BeklemeFormu"
import { SiteHeader, Logo } from "@/components/SiteHeader"
import { NAV } from "@/content/nav"

// Ana sayfa en fazla 5 dakikada bir yenilenir (yaklaşan etkinlik değişebilir)
export const revalidate = 300

const STATS = [
  { value: "40+", label: "Yarışma" },
  { value: "184", label: "Performans" },
  { value: "5", label: "Disiplin" },
  { value: "110", label: "Jüri" }
]

export default function Home() {
  return (
    <main className="bg-paper text-ink">
      {/* ---------------- HEADER ---------------- */}
      <SiteHeader />

      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-70" />
        <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-sun/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-orange/15 blur-3xl" />

        <div className="shell relative py-20 sm:py-28">
          <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <h1 className="display mt-7 text-[clamp(3rem,10vw,7.5rem)] text-navy">
                Türkiye&apos;nin
                <br />
                <span className="highlight">dans sahnesi</span>
                <br />
                tek adreste
              </h1>

              <p className="display mt-8 text-2xl text-orange sm:text-3xl">{site.hero.lead}</p>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted text-pretty">
                {site.hero.body}
              </p>

              {/* SS2: butonlar yer değiştirdi — üstte Yarışmalar, altta Sonuç yükle */}
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <a href={site.cta.competitions.href} className="btn-primary">
                  {site.cta.competitions.label}
                  <span aria-hidden="true">→</span>
                </a>
                <a href={site.cta.upload.href} className="btn-navy">
                  {site.cta.upload.label}
                </a>
              </div>
            </div>

            {/* Görsel yerine grafik blok — tıklanınca yaklaşan etkinliğe gider */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <a
                href={site.nextEvent.href}
                aria-label={`${site.nextEvent.name} — yaklaşan etkinlik`}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-xl3 bg-navy shadow-card transition hover:shadow-lift"
              >
                <div className="absolute inset-0 stripe-orange" />
                <div className="absolute inset-x-0 top-0 h-1/2 bg-orange" />
                <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border-[18px] border-sun/90 transition group-hover:scale-105" />
                <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
                <div className="absolute bottom-0 inset-x-0 bg-navy/95 p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-sun">
                    {site.nextEvent.label}
                  </p>
                  <p className="display mt-2 text-2xl leading-[1.05] text-white sm:text-3xl">
                    {site.nextEvent.name}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white/70">
                    {site.nextEvent.eps} · {site.nextEvent.date} · {site.nextEvent.city}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-sun px-4 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-navy transition group-hover:bg-sun-dark">
                    Etkinliği gör
                    <span aria-hidden>→</span>
                  </span>
                </div>
              </a>
              <div className="absolute -bottom-7 -right-5 hidden rounded-xl2 bg-sun px-6 py-4 shadow-card sm:block">
                <p className="display text-3xl text-navy">2027</p>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy/60">sezon</p>
              </div>
            </div>
          </div>
        </div>

        {/* İstatistik şeridi */}
        <div className="relative border-y border-navy/10 bg-navy">
          <div className="shell py-10">
            <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-sun">
              Lansman Sezonu Verileri
            </p>
            <div className="mt-8 grid grid-cols-2 divide-navy/20 lg:grid-cols-4 lg:divide-x">
              {STATS.map((s) => (
                <div key={s.label} className="px-4 py-4 text-center">
                  <p className="display text-4xl text-sun sm:text-5xl">{s.value}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-white/55">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- TURUNCU BLOK ---------------- */}
      <section className="relative overflow-hidden bg-orange">
        <div className="absolute inset-0 stripe-orange opacity-60" />
        <div className="shell relative py-20">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              {/* SS4: "IS Group" üst başlığı kaldırıldı */}
              <h2 className="display mt-4 text-[clamp(2.5rem,7vw,5rem)] text-white">
                Sahne hazır.
                <br />
                <span className="text-sun">Sen gelsene.</span>
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:w-[30rem]">
              {site.pillars.map((p) => (
                <Link
                  key={p.title}
                  href={p.href}
                  className="group rounded-xl2 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1"
                >
                  <p className="display text-lg text-navy">
                    {p.title}
                    <span className="ml-2 inline-block text-orange transition group-hover:translate-x-1">
                      &rarr;
                    </span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.body}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- PLATFORM ---------------- */}
      <section id="ozellikler" className="bg-cream py-24">
        <div className="shell">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange">Platform Rehberi</p>
            <h2 className="display mt-3 text-[clamp(2.25rem,6vw,4rem)] text-navy">Ne Sunuyoruz</h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {site.features.map((f, i) => {
              const accents = ["bg-orange", "bg-sun", "bg-navy"]
              return (
                <article key={f.title} className="card group hover:-translate-y-1.5">
                  <div className={`h-1.5 w-14 rounded-full ${accents[i % 3]}`} />
                  <h3 className="display mt-6 text-2xl text-navy">{f.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{f.body}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------------- SONUÇLAR ---------------- */}
      <section id="sonuclar" className="bg-white py-24">
        <div className="shell">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange">Sonuçlar</p>
              <h2 className="display mt-3 text-[clamp(2.25rem,6vw,4rem)] text-navy">
                Her jüri puanı
                <br />
                <span className="highlight highlight-orange">açıkça</span> görünür
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-muted text-pretty">
                Masa hakemi yarışma bitiminde sonuçları yükler. Seyirci sırayı, toplamı ve
                hangi jüri kaç verdiğini tek ekranda görür. Dansçıların kimliği gizli kalır —
                sahnede <strong className="text-navy">koreografi adı</strong> ya da{" "}
                <strong className="text-navy">Guest</strong> olarak anılır; her
                performansın <strong className="text-navy">sırt numarası</strong> yazılır.
              </p>
            </div>
            <a href="#yarismalar" className="btn-ghost shrink-0">
              Tüm yarışmalar
            </a>
          </div>

          {/* Yarışmalar — üstte */}
          <div id="yarismalar" className="mt-14 scroll-mt-24">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-navy/50">
              Yarışmalar
            </p>
            <div className="mt-5 flex gap-4 overflow-x-auto pb-3">
              {site.competitions.map((c, i) => (
                <Link
                  key={`${c.name}-${c.eps}-${i}`}
                  href={c.href ?? "/sonuclar"}
                  className={`group min-w-[17rem] shrink-0 rounded-xl2 border p-5 shadow-card transition hover:-translate-y-1 ${
                    c.live
                      ? "border-orange/40 bg-orange/[0.06]"
                      : "border-navy/10 bg-white hover:border-navy/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] ${
                        c.live ? "bg-orange text-white" : "bg-navy/10 text-navy/60"
                      }`}
                    >
                      {c.eps}
                    </span>
                    {c.live && (
                      <span className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-orange">
                        Yayında
                      </span>
                    )}
                  </div>
                  <p className="display mt-4 text-base leading-tight text-navy">{c.name}</p>
                  <p className="mt-3 text-xs font-semibold text-navy/55">
                    {c.date} · {c.city}
                  </p>
                  <p className="mt-4 inline-flex items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-orange">
                    Sonuçlar
                    <span
                      className="transition group-hover:translate-x-1"
                      aria-hidden
                    >
                      →
                    </span>
                  </p>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ---------------- KİMLER İÇİN ---------------- */}
      <section id="hakkimizda" className="relative overflow-hidden bg-navy py-24">
        <div className="absolute inset-0 grid-lines opacity-[0.12]" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-orange/25 blur-3xl" />
        <div className="shell relative">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-sun">Kimler için</p>
            <h2 className="display mt-3 text-[clamp(2.25rem,6vw,4rem)] text-white">
              Herkes için
              <br />
              <span className="text-sun">bir yer.</span>
            </h2>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {site.who.map((w) => (
              <div
                key={w.role}
                className="rounded-xl2 border border-white/10 bg-white/[0.04] p-6 transition hover:border-sun/40 hover:bg-white/[0.07]"
              >
                <p className="display text-xl text-sun">{w.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- GALERİ ---------------- */}
      <section id="galeri" className="bg-cream py-24">
        <div className="shell">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange">Galeri</p>
            <h2 className="display mt-3 text-[clamp(2.25rem,6vw,4rem)] text-navy">
              <span className="highlight">Sahnelerden</span>
              <br />
              kareler
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted text-pretty">{site.gallery.body}</p>
          </div>

          {/* SS7: kutucuklar organizasyon adlarını gösterir, en yeni en üstte */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { h: "h-56", bg: "bg-navy", fg: "text-white/90" },
              { h: "h-40", bg: "bg-orange", fg: "text-white/95" },
              { h: "h-48", bg: "bg-sun", fg: "text-navy" },
              { h: "h-64", bg: "bg-navy-deep", fg: "text-white/90" }
            ].map((c, i) => (
              <div
                key={site.gallery.events[i]}
                className={`group relative overflow-hidden rounded-xl2 ${c.h} ${c.bg} shadow-card`}
              >
                <div className="absolute inset-0 stripe-orange opacity-0 transition group-hover:opacity-100" />
                <div className="absolute inset-0 grid place-items-center p-4">
                  <span className={`display text-center text-xl leading-tight sm:text-2xl ${c.fg}`}>
                    {site.gallery.events[i]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- ERKEN ERİŞİM / BEKLEME LİSTESİ ---------------- */}
      <section id="erken-erisim" className="bg-sun py-20">
        <div className="shell flex flex-col items-center text-center">
          <h2 className="display max-w-3xl text-[clamp(2.25rem,7vw,4.5rem)] text-navy">
            {site.waitlist.title}
          </h2>
          <p className="mt-5 max-w-xl text-lg text-navy/70">{site.waitlist.body}</p>
          <BeklemeFormu />
        </div>
      </section>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="bg-navy-deep py-14">
        <div className="shell flex flex-col items-center justify-between gap-8 sm:flex-row">
          <Logo />
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm font-semibold text-white/50">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="transition hover:text-sun">
                {n.label}
              </a>
            ))}
          </div>
          <p className="text-sm text-white/35">{site.footer}</p>
        </div>
      </footer>
    </main>
  )
}
