import type { Metadata, Viewport } from 'next'
import { Outfit } from 'next/font/google'
import './globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://www.mikrobi-musik.de'),
  alternates: {
    canonical: './',
  },
  title: {
    default: 'Mikrobi-Musik | Personalisierte Auftragssongs & Herzensprojekte',
    template: '%s | Mikrobi-Musik',
  },
  description:
    'Individuelle Wunschlieder für Hochzeit, Geburtstag & besondere Momente ab 49 € Festpreis – optional mit lasergravierter QR-Code-Schieferplatte. Finanziert ehrenamtliche Mutmach-Songs.',
  keywords: [
    'Lied schreiben lassen',
    'Personalisierter Song Geschenk',
    'Auftragssong Hochzeit',
    'Individuelles Lied Geburtstag',
    'Eigenen Song komponieren lassen',
    'Song verschenken',
    'Schieferplatte mit QR-Code Song',
    'Persönliches Lied Geschenkidee',
    'Musikkomposition Auftrag',
    'Mikrobi-Musik',
    'Robin Hood Prinzip Musik',
    'Mirko Neumann',
  ],
  verification: {
    other: {
      'p:domain_verify': '6267a5ef182e30834f1cca82aa9c0543',
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  openGraph: {
    title: 'Mikrobi-Musik | Dein persönlicher Song mit Herz',
    description:
      'Maßgeschneiderte Lieder für besondere Anlässe (ab 49 €) und kostenlose Mutmach-Musik für Kinderkliniken & Hospize nach dem Robin-Hood-Prinzip.',
    url: 'https://www.mikrobi-musik.de',
    siteName: 'Mikrobi-Musik',
    locale: 'de_DE',
    type: 'website',
    images: [
      {
        url: '/images/mikrobi-logo.png',
        width: 1200,
        height: 1200,
        alt: 'Mikrobi-Musik – Personalisierte Auftragssongs & Herzensprojekte',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mikrobi-Musik | Personalisierte Auftragssongs & Herzensprojekte',
    description:
      'Individuelle Wunschlieder ab 49 € Festpreis zur Förderung ehrenamtlicher Herzensprojekte.',
    images: ['/images/mikrobi-logo.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#05050A',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'MusicGroup',
      '@id': 'https://www.mikrobi-musik.de/#organization',
      name: 'Mikrobi-Musik',
      url: 'https://www.mikrobi-musik.de',
      logo: 'https://www.mikrobi-musik.de/icon.png',
      image: 'https://www.mikrobi-musik.de/images/mikrobi-logo.png',
      description:
        'Personalisierte Auftragssongs für private Anlässe und ehrenamtliche Herzensprojekte nach dem Robin-Hood-Prinzip.',
      founder: {
        '@type': 'Person',
        name: 'Mirko Neumann',
      },
      areaServed: 'DE',
      priceRange: '49 €',
      sameAs: [
        'https://www.youtube.com/channel/UCkNhzYx90Fix5KtVyUMd2TQ',
        'https://open.spotify.com/intl-de/artist/1pOWPwDhzPBUE2hgi7B3AQ',
        'https://www.pinterest.com/mikrobimusik',
      ],
    },
    {
      '@type': 'Service',
      name: 'Personalisierter Auftragssong',
      provider: { '@id': 'https://www.mikrobi-musik.de/#organization' },
      areaServed: 'DE',
      description:
        'Individuell getexteter und produzierter Wunschlied-Auftrag inklusive 3 Korrekturschleifen sowie WAV- und MP3-Masterdateien.',
      offers: {
        '@type': 'Offer',
        price: '49.00',
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
      },
    },
    {
      '@type': 'Product',
      name: 'Lasergravierte Schieferplatte mit Song-QR-Code',
      image: 'https://www.mikrobi-musik.de/images/schieferplatte.jpg',
      description:
        'Naturschiefer-Platte (100 × 100 mm) mit persönlicher Lasergravur und direktem QR-Code zum Anhören des Songs.',
      brand: { '@type': 'Brand', name: 'Mikrobi-Musik' },
      offers: {
        '@type': 'Offer',
        price: '14.90',
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
      },
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de" className={`${outfit.variable} dark`}>
      <body className="antialiased font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  )
}