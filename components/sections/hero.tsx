import Image from "next/image"
import Link from "next/link"
import { HeroAudioPlayer } from "@/components/sections/hero-audio-player"

const HERO_ARTWORK = "/images/mikrobi-logo.png"

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex flex-col justify-center pt-28 pb-16 px-6 overflow-hidden"
    >
      {/* Cinematischer Hintergrund-Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 8%, oklch(0.82 0.14 74 / 0.22), transparent 70%), radial-gradient(50% 40% at 50% 100%, oklch(0.68 0.13 52 / 0.18), transparent 75%)",
        }}
      />

      {/* Feine goldene Akzentlinie */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[42%] -z-10 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"
      />

      <div className="w-full max-w-6xl mx-auto z-10">
        {/* --- ABOVE THE FOLD: 2-Spalten-Grunt-Test-Hero --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-20">
          {/* Linke Spalte (7 Spalten): Klares Angebot, Nutzen & Sofort-CTAs */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <p className="inline-block text-xs md:text-sm uppercase tracking-[0.28em] text-gold mb-4 font-medium">
              Mikrobi-Musik &bull; Personalisierte Songs mit Herz
            </p>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-light tracking-tight text-foreground leading-[1.15] mb-6">
              Dein persönlicher Song –{" "}
              <span className="text-gold-gradient font-semibold">
                maßgeschneidert
              </span>{" "}
              für unvergessliche Momente.
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 max-w-2xl mx-auto lg:mx-0">
              Ob zur Hochzeit, zum runden Geburtstag oder als bewegendes
              Dankeschön. Ich schreibe und produziere dein individuelles Lied
              zum{" "}
              <strong className="text-foreground font-medium">
                transparenten Festpreis ab 49&nbsp;€
              </strong>
              . Gleichzeitig finanzierst du mit jedem Auftrag{" "}
              <strong className="text-foreground font-medium">
                kostenlose Mutmach-Lieder
              </strong>{" "}
              für schwerkranke Kinder, Hospize und Demenzeinrichtungen.
            </p>

            {/* Direkte Handlungs-Buttons (CTAs) */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
              <a
                href="#kontakt"
                className="w-full sm:w-auto text-center px-8 py-3.5 bg-gradient-to-b from-gold-soft via-gold to-copper text-primary-foreground rounded-full font-semibold hover:brightness-110 transition-all shadow-[0_0_25px_rgba(209,164,61,0.3)] hover:shadow-[0_0_35px_rgba(209,164,61,0.45)]"
              >
                Persönlichen Song anfragen
              </a>

              <Link
                href="/auftragssongs"
                className="w-full sm:w-auto text-center px-7 py-3.5 rounded-full border border-gold/40 bg-background/60 text-foreground font-medium hover:border-gold hover:bg-gold/10 transition-all"
              >
                Demos &amp; Preise ansehen
              </Link>
            </div>

            {/* 3 schnelle Vertrauens-Anker */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="text-gold font-bold">✓</span> Festpreis ab 49&nbsp;€
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-gold font-bold">✓</span> Bis zu 3 Anpassungen inklusive
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-gold font-bold">✓</span> Robin-Hood-Herzensprojekt
              </span>
            </div>
          </div>

          {/* Rechte Spalte (5 Spalten): Kompaktes Artwork + Direkte Hörprobe */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[300px] sm:max-w-[340px] mb-6">
              <div
                aria-hidden
                className="absolute inset-0 -z-10 rounded-[2rem] blur-3xl"
                style={{
                  background:
                    "radial-gradient(50% 50% at 50% 50%, oklch(0.82 0.14 74 / 0.35), transparent 70%)",
                }}
              />
              <div
                className="animate-[mikrobi-float_7s_ease-in-out_infinite] overflow-hidden rounded-[1.75rem] border border-gold/30 shadow-[0_0_40px_rgba(209,164,61,0.22)]"
                style={{ animationDuration: "7s" }}
              >
                <Image
                  src={HERO_ARTWORK}
                  alt="Mikrobi-Musik – Personalisierte Songs"
                  width={700}
                  height={700}
                  priority
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>

            {/* Titelsong direkt im Sichtbereich hörbar */}
            <div className="w-full">
              <HeroAudioPlayer />
            </div>
          </div>
        </div>

        {/* --- Das Robin-Hood-Prinzip & Zwei-Säulen-Modell --- */}
        <div className="pt-8 border-t border-border/60">
          <div className="mb-10 max-w-2xl mx-auto text-center">
            <p className="text-xs uppercase tracking-[0.28em] text-gold mb-2 font-medium">
              Zwei Wege &bull; Eine Mission
            </p>
            <h2 className="text-2xl md:text-3xl font-semibold text-gold-gradient mb-3">
              Das Robin-Hood-Prinzip
            </h2>
            <p className="text-muted-foreground leading-relaxed text-base">
              Mit jedem gebuchten Auftragssong ermöglichst du mir, Software,
              Server und Produktionsmittel zu finanzieren – damit ich Menschen
              in schweren Lebenslagen kostenlos mit Musik Mut machen kann.
            </p>
          </div>

          {/* Das Zwei-Säulen Grid */}
          <div className="grid md:grid-cols-2 gap-8 w-full">
            {/* Säule 1: Auftragssongs */}
            <div className="flex flex-col items-center p-8 rounded-2xl border border-border glass transition-transform hover:-translate-y-1">
              <span className="text-xs uppercase tracking-widest text-gold mb-2">
                Für deine besonderen Anlässe
              </span>
              <h3 className="text-2xl font-semibold mb-4 text-foreground text-center">
                Maßgeschneiderte Auftragssongs
              </h3>
              <p className="text-muted-foreground mb-8 text-center flex-grow">
                Der Soundtrack für eure wichtigsten Meilensteine. Lass deinen
                ganz persönlichen Song komponieren – perfekt als Geschenk für
                Hochzeiten, Geburtstage und Jubiläen zum transparenten Festpreis
                ab 49&nbsp;€.
              </p>
              <Link
                href="/auftragssongs"
                className="mt-auto px-8 py-3 bg-gradient-to-b from-gold-soft via-gold to-copper text-primary-foreground rounded-full font-medium hover:brightness-110 transition-all w-full md:w-auto text-center shadow-[0_0_25px_rgba(209,164,61,0.25)] hover:shadow-[0_0_35px_rgba(209,164,61,0.4)]"
              >
                Zu den Demos &amp; Preisen
              </Link>
            </div>

            {/* Säule 2: Ehrenamt */}
            <div className="flex flex-col items-center p-8 rounded-2xl border border-border glass transition-transform hover:-translate-y-1">
              <span className="text-xs uppercase tracking-widest text-gold mb-2">
                100 % kostenfrei für Betroffene
              </span>
              <h3 className="text-2xl font-semibold mb-4 text-foreground text-center">
                Ehrenamtliche Herzensprojekte
              </h3>
              <p className="text-muted-foreground mb-8 text-center flex-grow">
                Musik, die Kraft gibt, wo sie am meisten gebraucht wird.
                Kostenlose Mutmach- und Erinnerungslieder für schwerkranke
                Kinder, Hospizgäste und Menschen mit Demenz.
              </p>
              <Link
                href="/herzensprojekte"
                className="mt-auto px-8 py-3 bg-gradient-to-b from-gold-soft via-gold to-copper text-primary-foreground rounded-full font-medium hover:brightness-110 transition-all w-full md:w-auto text-center shadow-[0_0_25px_rgba(209,164,61,0.25)] hover:shadow-[0_0_35px_rgba(209,164,61,0.4)]"
              >
                Zu den Demos &amp; Projekten
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}