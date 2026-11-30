export function ImpressumContent() {
  return (
    <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
      <p>
        Mirko Neumann
        <br />
        Mikrobi-Musik
        <br />
        Joh.-Seb.-Bach-Straße 49
        <br />
        72581 Dettingen an der Erms
      </p>

      <div>
        <h3 className="mb-1 text-base font-semibold text-foreground">Kontakt</h3>
        <p>
          Telefon: 015679521864
          <br />
          E-Mail: neumannmirko77@gmail.com
        </p>
      </div>

      <div>
        <h3 className="mb-1 text-base font-semibold text-foreground">Umsatzsteuer-ID &amp; Kleinunternehmerstatus</h3>
        <p>
          Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:
          <br />
          DE461997701
        </p>
        <p className="mt-1">
          Gemäß § 19 UStG wird als Kleinunternehmer keine Umsatzsteuer berechnet und nicht gesondert ausgewiesen.
        </p>
      </div>

      <div>
        <h3 className="mb-1 text-base font-semibold text-foreground">
          Hinweis zum Widerrufsrecht bei Individualanfertigungen
        </h3>
        <p>
          Sowohl unsere personalisierten Auftragssongs (digitale Audio-Dateien nach deinen persönlichen Vorgaben) als
          auch die individuell lasergravierten Schieferplatten mit persönlichem Song-QR-Code werden ausschließlich nach
          Kundenspezifikation angefertigt. Gemäß § 312g Abs. 2 Nr. 1 BGB besteht bei individuell angefertigten Waren
          kein Widerrufsrecht. Bei digitalen Inhalten erlischt ein etwaiges Widerrufsrecht gemäß § 356 Abs. 5 BGB
          mit Beginn der individuellen Produktion nach deiner ausdrücklichen Zustimmung.
        </p>
      </div>

      <div>
        <h3 className="mb-1 text-base font-semibold text-foreground">
          Verbraucherstreitbeilegung / Universalschlichtungsstelle
        </h3>
        <p>
          Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
          teilzunehmen.
        </p>
      </div>

      <p className="text-xs">
        Quelle:{" "}
        <a
          href="https://www.e-recht24.de/impressum-generator.html"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-gradient underline"
        >
          eRecht24
        </a>
      </p>
    </div>
  )
}

export function DatenschutzContent() {
  return (
    <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
      <div>
        <h3 className="mb-2 text-lg font-semibold text-foreground">1. Datenschutz auf einen Blick</h3>
        <h4 className="mb-1 font-semibold text-foreground/90">Allgemeine Hinweise</h4>
        <p>
          Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten
          passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie persönlich
          identifiziert werden können.
        </p>
      </div>

      <div>
        <h4 className="mb-1 font-semibold text-foreground/90">Datenerfassung auf dieser Website</h4>
        <p className="mb-2 font-medium text-foreground/80">
          Wer ist verantwortlich für die Datenerfassung auf dieser Website?
        </p>
        <p>
          Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber:
          <br />
          Mirko Neumann, Johann-Sebastian-Bach-Str. 49, 72581 Dettingen an der Erms.
          <br />
          Telefon: 015679521864, E-Mail: neumannmirko77@gmail.com.
        </p>

        <p className="mb-2 mt-3 font-medium text-foreground/80">Wie erfassen wir Ihre Daten?</p>
        <p>
          Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen (z. B. Daten, die Sie in das
          Song-Profil bzw. Kontaktformular eingeben). Andere Daten werden automatisch oder nach Ihrer Einwilligung
          beim Besuch der Website durch unsere IT-Systeme erfasst (vor allem technische Daten wie Browser,
          Betriebssystem oder Uhrzeit des Seitenaufrufs).
        </p>

        <p className="mb-2 mt-3 font-medium text-foreground/80">Wofür nutzen wir Ihre Daten?</p>
        <p>
          Ein Teil der Daten wird erhoben, um eine fehlerfreie Bereitstellung der Website zu gewährleisten. Die
          übermittelten Angaben aus dem Kontaktformular dienen der Angebotserstellung, Vertragsanbahnung, der
          individuellen Komposition Ihres Auftragssongs oder Herzensprojekts sowie auf Wunsch der Anfertigung einer
          personalisierten Schieferplatte mit Song-QR-Code.
        </p>
      </div>

      <div>
        <h3 className="mb-2 text-lg font-semibold text-foreground">
          2. Hosting, Content Delivery Network (CDN) &amp; Audio-Bereitstellung
        </h3>
        <h4 className="mb-1 font-semibold text-foreground/90">Cloudflare Workers, R2 &amp; D1</h4>
        <p>
          Wir hosten unsere Website, unsere Datenbank (Cloudflare D1) sowie die Audio-Dateien für Hörproben und
          persönliche Song-Links (Cloudflare R2 unter audio.mikrobi-musik.de) bei Cloudflare, Inc., 101 Townsend St,
          San Francisco, CA 94107, USA. Dabei wird der Datenverkehr zwischen Ihrem Browser und unserer Website über das
          Content Delivery Network von Cloudflare geleitet, um schnelle Ladezeiten, eine unterbrechungsfreie
          Audiowiedergabe ohne Drittanbieter-Tracking und maximale Sicherheit zu gewährleisten. Wir haben mit
          Cloudflare einen Vertrag über Auftragsverarbeitung (AVV) gemäß Art. 28 DSGVO geschlossen.
        </p>
      </div>

      <div>
        <h3 className="mb-2 text-lg font-semibold text-foreground">3. Formulare, E-Mail-Versand &amp; Drittanbieter</h3>

        <h4 className="mb-1 font-semibold text-foreground/90">
          Kontaktformular / Song-Profil (Web3Forms &amp; Brevo)
        </h4>
        <p>
          Wenn Sie uns Anfragen über das Song-Profil zukommen lassen, werden Ihre Angaben inklusive der von Ihnen dort
          angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns
          verarbeitet. Die technische Weiterleitung Ihrer Anfrage erfolgt über den Dienst Web3Forms; für den Versand
          automatischer Eingangsbestätigungen und Rückantworten per E-Mail nutzen wir den Dienst Brevo (Brevo SAS,
          106 boulevard Haussmann, 75008 Paris, Frankreich). Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1
          lit. b DSGVO zur Durchführung vorvertraglicher Maßnahmen.
        </p>

        <h4 className="mb-1 mt-3 font-semibold text-foreground/90">Eingebettete Musik-Dienste (Spotify)</h4>
        <p>
          Auf unserer Website sind Inhalte bzw. Player des Musikdienstes Spotify (Spotify AB, Regeringsgatan 19, 111 53
          Stockholm, Schweden) eingebunden. Beim Aufrufen oder Abspielen dieser Inhalte wird eine direkte Verbindung
          zwischen Ihrem Browser und den Servern von Spotify hergestellt, wodurch Spotify Informationen über Ihren
          Besuch und Ihre IP-Adresse erhält. Die Audio-Hörproben unserer Auftragssongs und Herzensprojekte werden
          hingegen direkt über unseren eigenen Player ohne externe Tracking-Dienste bereitgestellt.
        </p>

        <h4 className="mb-1 mt-3 font-semibold text-foreground/90">Zahlungsabwicklung (PayPal &amp; Banküberweisung)</h4>
        <p>
          Im Rahmen der Auftragsabwicklung bieten wir Zahlungen per Banküberweisung (unter Nutzung von GiroCodes) sowie
          per PayPal an. Wenn Sie per PayPal bezahlen, werden Ihre Zahlungsdaten an PayPal (Europe) S.à r.l. et Cie,
          S.C.A., 22-24 Boulevard Royal, L-2449 Luxembourg weitergeleitet. Die Weitergabe erfolgt auf Grundlage von
          Art. 6 Abs. 1 lit. b DSGVO zur Vertragserfüllung.
        </p>
      </div>

      <div>
        <h3 className="mb-2 text-lg font-semibold text-foreground">4. Ihre Rechte</h3>
        <p>
          Sie haben jederzeit das Recht auf unentgeltliche Auskunft über Ihre gespeicherten personenbezogenen Daten,
          deren Herkunft und Empfänger und den Zweck der Datenverarbeitung sowie ein Recht auf Berichtigung oder
          Löschung dieser Daten. Hierzu sowie zu weiteren Fragen zum Thema Datenschutz können Sie sich jederzeit an uns
          wenden.
        </p>
      </div>

      <p className="text-xs">
        Quelle:{" "}
        <a
          href="https://www.e-recht24.de"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-gradient underline"
        >
          eRecht24
        </a>
      </p>
    </div>
  )
}