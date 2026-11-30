"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft, Printer, FileText } from "lucide-react";

type BillingMode = "full" | "deposit" | "final";

function formatEuro(val: number): string {
  return val.toFixed(2).replace(".", ",") + " €";
}

function formatDateDE(isoStr: string): string {
  if (!isoStr) return "";
  const [y, m, d] = isoStr.split("-");
  return `${d}.${m}.${y}`;
}

export default function RechnungClient() {
  const [invNumber, setInvNumber] = useState("RE-2026-001");
  const [invDate, setInvDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [projectTitle, setProjectTitle] = useState("");
  const [custName, setCustName] = useState("");
  const [custAddress, setCustAddress] = useState("");

  const [hasSong, setHasSong] = useState(true);
  const [hasSlate, setHasSlate] = useState(false);
  const [extraName, setExtraName] = useState("");
  const [extraPrice, setExtraPrice] = useState("");
  const [billingMode, setBillingMode] = useState<BillingMode>("full");

  const [giroQrUrl, setGiroQrUrl] = useState<string>("");
  const [paypalQrUrl, setPaypalQrUrl] = useState<string>("");

  // Positionen berechnen
  const items: { title: string; desc: string; price: number }[] = [];
  if (hasSong) {
    items.push({
      title: "Personalisierter Auftragssong – Maßanfertigung",
      desc: "Individuelle Konzeption, Songwriting, professionelle Studio-Produktion inkl. bis zu 3 Korrekturschleifen sowie Master-Audio-Dateien (WAV & MP3).",
      price: 49.0,
    });
  }
  if (hasSlate) {
    items.push({
      title: "Lasergravierte Naturschiefer-Platte mit Song-QR-Code",
      desc: "Echte Schieferplatte (100 × 100 mm) mit persönlicher Lasergravur und direktem QR-Code zum Anhören des Songs (inkl. Versand innerhalb Deutschlands).",
      price: 14.9,
    });
  }
  const parsedExtra = parseFloat(extraPrice.replace(",", ".")) || 0;
  if (extraName.trim() && parsedExtra > 0) {
    items.push({
      title: extraName.trim(),
      desc: "Zusatzleistung gemäß individueller Vereinbarung.",
      price: parsedExtra,
    });
  }

  const fullTotal = items.reduce((sum, item) => sum + item.price, 0);
  const factor = billingMode === "full" ? 1 : 0.5;
  const dueTotal = Math.round(fullTotal * factor * 100) / 100;
  const paidDeposit = Math.round((fullTotal - dueTotal) * 100) / 100;

  const cleanInvNumber = invNumber.trim() || "RE-2026-001";
  const refText = `${cleanInvNumber} ${custName.trim() || "Kunde"}`.trim();
  const amountDot = dueTotal.toFixed(2);
  const paypalUrl = `https://www.paypal.com/paypalme/mikrobimusik/${amountDot}`;

  // QR-Codes (EPC-GiroCode & PayPal) aktualisieren
  useEffect(() => {
    const epcPayload = [
      "BCD",
      "002",
      "1",
      "SCT",
      "",
      "Mirko Neumann",
      "DE15500105175566881432",
      `EUR${amountDot}`,
      "",
      "",
      refText.substring(0, 70),
    ].join("\n");

    const qrOptions = {
      width: 180,
      margin: 1,
      color: { dark: "#18181b", light: "#ffffff" },
      errorCorrectionLevel: "M" as const,
    };

    QRCode.toDataURL(epcPayload, qrOptions)
      .then(setGiroQrUrl)
      .catch(() => setGiroQrUrl(""));

    QRCode.toDataURL(paypalUrl, qrOptions)
      .then(setPaypalQrUrl)
      .catch(() => setPaypalQrUrl(""));
  }, [amountDot, refText, paypalUrl]);

  const modeLabels: Record<BillingMode, string> = {
    full: "Gesamtrechnung (100 %)",
    deposit: "50 % Anzahlung",
    final: "50 % Schlussrechnung",
  };

  let startHint =
    "Nach Zahlungseingang erhältst du die finalen Master-Dateien (WAV & MP3) bzw. wird deine Schieferplatte gefertigt und versendet.";
  if (billingMode === "deposit") {
    startHint =
      "Die individuelle Produktion deines Liedes startet unmittelbar nach Eingang der Anzahlung.";
  } else if (billingMode === "final") {
    startHint =
      "Nach Eingang der Schlusszahlung werden die finalen Master-Dateien (WAV & MP3) freigegeben und eine bestellte Schieferplatte versendet.";
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pt-24 pb-16 px-4 sm:px-6 print:bg-white print:p-0 print:min-h-0">
      {/* Druck-Regeln für sauberes DIN A4 ohne Website-Header/Footer */}
      <style>{`
        @page {
          size: A4 portrait;
          margin: 0;
        }
        @media print {
          header, footer, nav, .no-print {
            display: none !important;
          }
          body, html {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .invoice-sheet {
            box-shadow: none !important;
            border-radius: 0 !important;
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
          }
        }
      `}</style>

      {/* Obere Admin-Leiste */}
      <div className="no-print max-w-[1380px] mx-auto mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-amber-500/40 hover:text-amber-300 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück zum Admin-Portal
          </Link>
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <FileText className="h-4 w-4" />
            Rechnungsgenerator
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 px-5 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:brightness-105 transition"
        >
          <Printer className="h-4 w-4" />
          Als PDF speichern / drucken
        </button>
      </div>

      {/* Haupt-Layout: Links Formular, Rechts DIN A4 Blatt */}
      <div className="max-w-[1380px] mx-auto flex flex-col xl:flex-row gap-8 items-start print:block print:max-w-none">
        {/* LINKE SIDEBAR (Eingaben) */}
        <aside className="no-print w-full xl:w-[410px] shrink-0 space-y-4">
          {/* 1. Rechnungsdaten */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              1. Rechnungsdaten
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Rechnungsnummer</label>
                <input
                  type="text"
                  value={invNumber}
                  onChange={(e) => setInvNumber(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Rechnungsdatum</label>
                <input
                  type="date"
                  value={invDate}
                  onChange={(e) => setInvDate(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Projekt / Anlass</label>
              <input
                type="text"
                placeholder="z. B. Hochzeitssong für Maik & Sarah"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 2. Kundendaten */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              2. Kundendaten
            </h2>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Vor- und Nachname</label>
              <input
                type="text"
                placeholder="Max Mustermann"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Straße, Hausnummer, PLZ &amp; Ort
              </label>
              <textarea
                rows={2}
                placeholder={"Musterstraße 12\n72581 Dettingen an der Erms"}
                value={custAddress}
                onChange={(e) => setCustAddress(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Positionen */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              3. Positionen auswählen
            </h2>

            <label className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3 cursor-pointer hover:border-zinc-700">
              <input
                type="checkbox"
                checked={hasSong}
                onChange={(e) => setHasSong(e.target.checked)}
                className="mt-1 h-4 w-4 accent-amber-500"
              />
              <div>
                <div className="text-sm font-semibold text-zinc-100">
                  Personalisierter Auftragssong (49,00 €)
                </div>
                <div className="text-xs text-zinc-400">
                  Inkl. 3 Korrekturschleifen &amp; Master (WAV &amp; MP3)
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3 cursor-pointer hover:border-zinc-700">
              <input
                type="checkbox"
                checked={hasSlate}
                onChange={(e) => setHasSlate(e.target.checked)}
                className="mt-1 h-4 w-4 accent-amber-500"
              />
              <div>
                <div className="text-sm font-semibold text-zinc-100">
                  Lasergravierte Schieferplatte (14,90 €)
                </div>
                <div className="text-xs text-zinc-400">
                  Naturschiefer (100 × 100 mm) mit Song-QR-Code inkl. Versand
                </div>
              </div>
            </label>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="col-span-2">
                <label className="block text-xs text-zinc-400 mb-1">Optional: Zusatzposition</label>
                <input
                  type="text"
                  placeholder="z. B. 2. Schieferplatte"
                  value={extraName}
                  onChange={(e) => setExtraName(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Preis (€)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={extraPrice}
                  onChange={(e) => setExtraPrice(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 4. Abrechnungsmodus */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              4. Abrechnungsmodus
            </h2>

            {(
              [
                {
                  id: "full",
                  title: "100 % Gesamtrechnung",
                  sub: "Kompletter Projektbetrag in einer Rechnung",
                },
                {
                  id: "deposit",
                  title: "50 % Anzahlung (Produktionsstart)",
                  sub: "Hälfte vorab, Rest bei Demo-Freigabe",
                },
                {
                  id: "final",
                  title: "50 % Schlussrechnung (Finale Freigabe)",
                  sub: "Restbetrag nach bereits geleisteter Anzahlung",
                },
              ] as const
            ).map((opt) => (
              <label
                key={opt.id}
                className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3 cursor-pointer hover:border-zinc-700"
              >
                <input
                  type="radio"
                  name="billingMode"
                  checked={billingMode === opt.id}
                  onChange={() => setBillingMode(opt.id)}
                  className="mt-1 h-4 w-4 accent-amber-500"
                />
                <div>
                  <div className="text-sm font-semibold text-zinc-100">{opt.title}</div>
                  <div className="text-xs text-zinc-400">{opt.sub}</div>
                </div>
              </label>
            ))}
          </div>
        </aside>

        {/* RECHTES DIN A4 BLATT */}
        <div className="flex-1 w-full overflow-x-auto flex justify-center print:block print:overflow-visible">
          <div
            className="invoice-sheet relative bg-white text-zinc-900 shadow-2xl rounded flex flex-col justify-between shrink-0"
            style={{
              width: "210mm",
              minHeight: "297mm",
              padding: "16mm 18mm 14mm 18mm",
              fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif',
            }}
          >
            {/* Goldene Top-Linie */}
            <div
              className="absolute top-0 left-0 right-0 h-[5px]"
              style={{ background: "linear-gradient(90deg, #9e7623, #dfb65c, #9e7623)" }}
            />

            <div>
              {/* Kopfbereich */}
              <div className="flex justify-between items-start gap-6 mb-5">
                <div>
                  <div className="text-[9.5px] text-zinc-500 border-b border-zinc-200 pb-1 mb-2.5 inline-block">
                    Mikrobi-Musik · Mirko Neumann · Joh.-Seb.-Bach-Straße 49 · 72581 Dettingen an der Erms
                  </div>
                  <div className="text-[13px] leading-relaxed min-h-[76px] whitespace-pre-line">
                    <strong className="font-bold text-zinc-900">
                      {custName.trim() || "[Vorname Nachname des Kunden]"}
                    </strong>
                    {"\n"}
                    {custAddress.trim() || "[Straße und Hausnummer]\n[PLZ und Ort]"}
                  </div>
                </div>

                <div className="text-right text-[11.5px] leading-relaxed text-zinc-600">
                  <div className="text-[21px] font-extrabold tracking-tight text-zinc-900 mb-0.5">
                    Mikrobi-<span className="text-[#9e7623]">Musik</span>
                  </div>
                  Mirko Neumann
                  <br />
                  Joh.-Seb.-Bach-Straße 49
                  <br />
                  72581 Dettingen an der Erms
                  <br />
                  E-Mail: info@mikrobi-musik.de
                  <br />
                  Web: www.mikrobi-musik.de
                  <br />
                  USt-IdNr.: DE461997701
                </div>
              </div>

              {/* Titelband */}
              <div className="flex justify-between items-center bg-[#fbf6eb] border border-[#ead8b1] border-l-4 border-l-[#c89b3c] rounded-md px-3.5 py-2.5 mb-3.5">
                <h2 className="text-[17px] font-bold text-zinc-900 m-0">
                  Rechnung #{cleanInvNumber}
                </h2>
                <span className="bg-zinc-900 text-amber-200 text-[11px] font-semibold px-2.5 py-1 rounded-full">
                  {modeLabels[billingMode]}
                </span>
              </div>

              {/* Metadaten */}
              <div className="grid grid-cols-4 gap-2.5 text-[11.5px] mb-4 pb-3 border-b border-zinc-200">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Rechnungsdatum
                  </span>
                  <strong className="font-semibold text-zinc-900">{formatDateDE(invDate)}</strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Leistungsdatum
                  </span>
                  <strong className="font-semibold text-zinc-900">entspricht Rechnungsdatum</strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Zahlungsart
                  </span>
                  <strong className="font-semibold text-zinc-900">Überweisung / PayPal</strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Projekt / Anlass
                  </span>
                  <strong className="font-semibold text-zinc-900">
                    {projectTitle.trim() || "Persönlicher Auftragssong"}
                  </strong>
                </div>
              </div>

              {/* Positionstabelle */}
              <table className="w-full border-collapse mb-3 text-[12.5px]">
                <thead>
                  <tr className="bg-zinc-900 text-white text-left text-[11px] uppercase tracking-wider">
                    <th className="py-2 px-2.5 w-[42px]">Pos.</th>
                    <th className="py-2 px-2.5">Leistungsbeschreibung</th>
                    <th className="py-2 px-2.5 text-right w-[65px]">Menge</th>
                    <th className="py-2 px-2.5 text-right w-[95px]">Einzelpreis</th>
                    <th className="py-2 px-2.5 text-right w-[95px]">Gesamt</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx} className="border-b border-zinc-200 align-top">
                      <td className="py-2.5 px-2.5">{idx + 1}</td>
                      <td className="py-2.5 px-2.5">
                        <div className="font-bold text-zinc-900 mb-0.5">{item.title}</div>
                        <div className="text-[11.5px] text-zinc-600 leading-snug">{item.desc}</div>
                      </td>
                      <td className="py-2.5 px-2.5 text-right whitespace-nowrap">1</td>
                      <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                        {formatEuro(item.price)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                        {formatEuro(item.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Summenblock */}
              <div className="flex justify-end mb-3.5">
                <div className="w-[290px] text-[12.5px]">
                  {billingMode === "full" && (
                    <div className="flex justify-between items-center mt-1 px-2.5 py-2 bg-[#fbf6eb] border border-[#e6cfa0] rounded-md text-zinc-900 font-extrabold text-[14.5px]">
                      <span>Fälliger Gesamtbetrag:</span>
                      <span>{formatEuro(dueTotal)}</span>
                    </div>
                  )}

                  {billingMode === "deposit" && (
                    <>
                      <div className="flex justify-between px-2 py-1 text-zinc-600">
                        <span>Gesamtauftragswert:</span>
                        <span>{formatEuro(fullTotal)}</span>
                      </div>
                      <div className="flex justify-between items-center mt-1 px-2.5 py-2 bg-[#fbf6eb] border border-[#e6cfa0] rounded-md text-zinc-900 font-extrabold text-[14.5px]">
                        <span>50 % Anzahlung fällig:</span>
                        <span>{formatEuro(dueTotal)}</span>
                      </div>
                    </>
                  )}

                  {billingMode === "final" && (
                    <>
                      <div className="flex justify-between px-2 py-1 text-zinc-600">
                        <span>Gesamtauftragswert:</span>
                        <span>{formatEuro(fullTotal)}</span>
                      </div>
                      <div className="flex justify-between px-2 py-1 text-zinc-600">
                        <span>Abzgl. geleistete Anzahlung:</span>
                        <span>- {formatEuro(paidDeposit)}</span>
                      </div>
                      <div className="flex justify-between items-center mt-1 px-2.5 py-2 bg-[#fbf6eb] border border-[#e6cfa0] rounded-md text-zinc-900 font-extrabold text-[14.5px]">
                        <span>50 % Restbetrag fällig:</span>
                        <span>{formatEuro(dueTotal)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Kleinunternehmerhinweis */}
              <div className="text-[11px] text-zinc-600 mb-4">
                <strong>Steuerhinweis:</strong> Gemäß § 19 UStG wird keine Umsatzsteuer berechnet
                (Kleinunternehmerregelung).
              </div>

              {/* Zahlungsbereich */}
              <div className="border-t border-zinc-200 pt-3 mb-3">
                <p className="text-[12px] text-zinc-900 mb-2.5">
                  Bitte begleichen Sie den fälligen Betrag von{" "}
                  <strong>{formatEuro(dueTotal)}</strong> innerhalb von <strong>7 Tagen</strong>{" "}
                  bequem über eine der folgenden Zahlungsarten:
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {/* GiroCode */}
                  <div className="border border-zinc-200 rounded-lg p-2.5 flex gap-2.5 items-center bg-zinc-50">
                    <div className="w-[78px] h-[78px] shrink-0 bg-white p-1 border border-zinc-200 rounded flex items-center justify-center">
                      {giroQrUrl && (
                        <img src={giroQrUrl} alt="GiroCode" className="w-full h-full object-contain" />
                      )}
                    </div>
                    <div className="text-[10.5px] leading-snug text-zinc-600">
                      <strong className="block text-[11.5px] text-zinc-900 mb-0.5">
                        Option 1: Banküberweisung (GiroCode)
                      </strong>
                      Kontoinhaber: <strong>Mirko Neumann</strong>
                      <br />
                      Bank: ING · IBAN:{" "}
                      <code className="bg-white border border-zinc-200 px-1 rounded text-[10px] text-zinc-900">
                        DE15 5001 0517 5566 8814 32
                      </code>
                      <br />
                      Verwendungszweck:{" "}
                      <code className="bg-white border border-zinc-200 px-1 rounded text-[10px] text-zinc-900">
                        {refText}
                      </code>
                    </div>
                  </div>

                  {/* PayPal */}
                  <div className="border border-zinc-200 rounded-lg p-2.5 flex gap-2.5 items-center bg-zinc-50">
                    <div className="w-[78px] h-[78px] shrink-0 bg-white p-1 border border-zinc-200 rounded flex items-center justify-center">
                      {paypalQrUrl && (
                        <img
                          src={paypalQrUrl}
                          alt="PayPal QR-Code"
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                    <div className="text-[10.5px] leading-snug text-zinc-600">
                      <strong className="block text-[11.5px] text-zinc-900 mb-0.5">
                        Option 2: PayPal Express
                      </strong>
                      Link:{" "}
                      <code className="bg-white border border-zinc-200 px-1 rounded text-[10px] text-zinc-900">
                        paypal.me/mikrobimusik/{amountDot}
                      </code>
                      <br />
                      Empfänger: <strong>Mikrobi-Musik</strong>
                      <br />
                      Bitte im Notizfeld <strong>{refText}</strong> angeben.
                    </div>
                  </div>
                </div>

                {/* Rechtlicher Ablauf- & Widerrufshinweis */}
                <div className="text-[10.5px] text-zinc-600 leading-snug bg-zinc-100 rounded-md px-3 py-2 mt-2.5">
                  <strong>Ablauf:</strong> {startHint}
                  <br />
                  <strong>Hinweis zur Individualanfertigung:</strong> Alle Songs und
                  lasergravierten Schieferplatten werden individuell nach Kundenspezifikation
                  angefertigt (kein Widerrufsrecht gemäß § 312g Abs. 2 Nr. 1 BGB bzw. Erlöschen
                  mit Produktionsbeginn gemäß § 356 Abs. 5 BGB).
                </div>
              </div>
            </div>

            {/* Fußzeile */}
            <footer className="border-t border-zinc-200 pt-2 text-[10px] text-zinc-500 flex justify-between">
              <span>Mikrobi-Musik · Mirko Neumann · 72581 Dettingen an der Erms</span>
              <span>USt-IdNr.: DE461997701 · www.mikrobi-musik.de</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}