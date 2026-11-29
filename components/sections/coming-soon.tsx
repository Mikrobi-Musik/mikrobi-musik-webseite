import { GraduationCap, QrCode, ArrowDown } from "lucide-react"
import { ZoomableImage } from "@/components/ui/zoomable-image"

export function ComingSoon() {
  return (
    <section id="coming-soon" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <div className="glass relative overflow-hidden rounded-3xl border border-border p-8 sm:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.82 0.14 74 / 0.25), transparent 70%)" }}
        />
        <div className="relative">
          <p className="mb-4 text-xs uppercase tracking-[0.2em] text-gold">Andenken &amp; Ausblick</p>
          <h2 className="max-w-2xl text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Musik zum Anfassen – <span className="text-gold-gradient">&amp; was als Nächstes kommt</span>
          </h2>
          <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">
            Mach deinen persönlichen Song zu einem bleibenden Geschenk für die Ewigkeit – und wirf einen Blick darauf,
            woran ich hinter den Kulissen noch arbeite.
          </p>

          <div className="mt-10 grid gap-6 lg:grid-cols-12 items-stretch">
            {/* Highlight-Karte: Lasergravierte Schieferplatte (7 Spalten) */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row gap-6 rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/10 via-secondary/40 to-secondary/20 p-5 sm:p-6">
              <ZoomableImage
                src="/images/schieferplatte.jpg"
                alt="Lasergravierte Naturschiefer-Platte mit QR-Code zum Song"
                caption="Echte Naturschiefer-Platte (100 × 100 mm) mit persönlicher Lasergravur & Song-QR-Code"
                sizes="(max-width: 640px) 100vw, 176px"
                className="w-full sm:w-44 shrink-0 aspect-[3/4] rounded-xl border border-gold/30 shadow-lg"
              />

              <div className="flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-medium text-gold mb-3">
                    <QrCode className="h-3.5 w-3.5" />
                    Neu &bull; Optional zum Song buchbar
                  </div>
                  <h3 className="text-xl font-bold text-foreground">
                    Lasergravierte Schieferplatte mit Song-QR-Code
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Echte Naturschiefer-Platte (100 &times; 100&nbsp;mm) mit rustikaler Bruchkante – individuell
                    lasergraviert mit Songtitel, Name, persönlicher Widmung und direktem QR-Code zum sofortigen
                    Anhören per Smartphone.
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-lg font-bold text-gold">+ 14,90&nbsp;€</span>
                    <span className="ml-1.5 text-xs text-muted-foreground">inkl. Versand (DE)</span>
                  </div>
                  <a
                    href="#kontakt"
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-gold-soft to-copper px-4 py-2 text-xs font-semibold text-primary-foreground hover:brightness-110 transition-all"
                  >
                    Beim Song-Profil auswählen
                    <ArrowDown className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Ausblick-Karte: Tutorials (5 Spalten) */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-border bg-secondary/30 p-6">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-gradient-to-b from-gold-soft/20 to-copper/10">
                    <GraduationCap className="h-5 w-5 text-gold" strokeWidth={1.75} />
                  </div>
                  <span className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
                    Coming Soon
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground">Tutorials &amp; Blick hinter die Kulissen</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  In Kürze folgen praxisnahe Einblicke rund um Songwriting, Storytelling, KI-gestützte
                  Musikproduktion und wie aus einer Idee ein fertiges Lied entsteht.
                </p>
              </div>

              <p className="mt-6 text-xs text-gold/90 font-medium">
                In Vorbereitung &bull; Bald hier verfügbar
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}