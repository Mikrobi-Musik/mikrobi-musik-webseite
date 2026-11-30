"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Upload,
  Download,
  Copy,
  Check,
  Trash2,
  LogOut,
  Music,
  Loader2,
  ExternalLink,
  Sliders,
  Eye,
  Sparkles,
  FileText,
} from "lucide-react";
import type { SongRecord } from "@/lib/d1";
import {
  generateSlateSvg,
  generateSlateLaserPng,
  SLATE_FONTS,
  type SlateFontId,
} from "@/lib/laser-svg";

export default function AdminDashboardPage() {
  const router = useRouter();

  const [songs, setSongs] = useState<SongRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  // Song-Upload Formular
  const [recipient, setRecipient] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [errorText, setErrorText] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // WYSIWYG Schiefer-Studio States
  const [studioTitle, setStudioTitle] = useState("Ein Lied des Lächelns");
  const [studioRecipient, setStudioRecipient] = useState("Anna & Lukas");
  const [studioSender, setStudioSender] = useState("Von Herzen gewidmet");
  const [studioSlug, setStudioSlug] = useState("yFlGm4LW");
  const [customUrlOverride, setCustomUrlOverride] = useState("");

  // Plattenmaß & effektiver innerer Gravurbereich (z. B. 85x85 mm auf 100x100 mm Schiefer)
  const [widthMm, setWidthMm] = useState<number>(100);
  const [heightMm, setHeightMm] = useState<number>(100);
  const [effectiveWidthMm, setEffectiveWidthMm] = useState<number>(85);
  const [effectiveHeightMm, setEffectiveHeightMm] = useState<number>(85);

  const [fontId, setFontId] = useState<SlateFontId>("alex-brush");
  const [fontScale, setFontScale] = useState<number>(1.0);
  const [showOuterFrame, setShowOuterFrame] = useState<boolean>(true);
  const [showSoundwaves, setShowSoundwaves] = useState<boolean>(true);
  const [slatePreviewMode, setSlatePreviewMode] = useState<boolean>(true);

  const [svgWithSender, setSvgWithSender] = useState<string>("");
  const [svgWithoutSender, setSvgWithoutSender] = useState<string>("");
  const [renderingSvg, setRenderingSvg] = useState<boolean>(false);

  const getPublicSongUrl = useCallback((slug: string): string => {
    const cleanSlug = slug.trim().replace(/^\/+/, "");
    return `https://mikrobi-musik.de/song/${cleanSlug || "demo"}`;
  }, []);

  const activeQrUrl = customUrlOverride.trim() || getPublicSongUrl(studioSlug);

  // Live-SVGs (Variante A & B) bei jeder Änderung neu rendern
  useEffect(() => {
    let cancelled = false;

    async function renderPreviews() {
      setRenderingSvg(true);
      try {
        const baseOptions = {
          songUrl: activeQrUrl,
          title: studioTitle,
          recipient: studioRecipient,
          sender: studioSender,
          widthMm,
          heightMm,
          effectiveWidthMm,
          effectiveHeightMm,
          fontId,
          fontScale,
          showOuterFrame,
          showSoundwaves,
          forExport: false,
        };

        const [svgA, svgB] = await Promise.all([
          generateSlateSvg({ ...baseOptions, includeSender: true }),
          generateSlateSvg({ ...baseOptions, includeSender: false }),
        ]);

        if (!cancelled) {
          setSvgWithSender(svgA);
          setSvgWithoutSender(svgB);
        }
      } catch (err) {
        console.error("SVG-Vorschau Fehler:", err);
      } finally {
        if (!cancelled) setRenderingSvg(false);
      }
    }

    const timer = setTimeout(renderPreviews, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    activeQrUrl,
    studioTitle,
    studioRecipient,
    studioSender,
    widthMm,
    heightMm,
    effectiveWidthMm,
    effectiveHeightMm,
    fontId,
    fontScale,
    showOuterFrame,
    showSoundwaves,
  ]);

  async function loadSongs() {
    setLoadingList(true);
    try {
      const res = await fetch("/api/admin/songs");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = (await res.json()) as { songs?: SongRecord[]; error?: string };
      if (data.songs) {
        setSongs(data.songs);
      }
    } catch {
      setErrorText("Songs konnten nicht geladen werden.");
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    loadSongs();
  }, []);

  async function triggerSvgDownload(includeSender: boolean, suffix: string) {
    const exportSvg = await generateSlateSvg({
      songUrl: activeQrUrl,
      title: studioTitle,
      recipient: studioRecipient,
      sender: studioSender,
      includeSender,
      widthMm,
      heightMm,
      effectiveWidthMm,
      effectiveHeightMm,
      fontId,
      fontScale,
      showOuterFrame,
      showSoundwaves,
      forExport: true,
    });

    const blob = new Blob([exportSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = `${studioRecipient}-${studioTitle}`
      .toLowerCase()
      .replace(/[^a-z0-9äöüß]+/gi, "-")
      .replace(/^-|-$/g, "");
    a.href = url;
    a.download = `schiefer-${effectiveWidthMm}x${effectiveHeightMm}mm-${safeName || "song"}-${suffix}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function triggerPngDownload(includeSender: boolean, suffix: string) {
    try {
      const pngBlob = await generateSlateLaserPng({
        songUrl: activeQrUrl,
        title: studioTitle,
        recipient: studioRecipient,
        sender: studioSender,
        includeSender,
        widthMm,
        heightMm,
        effectiveWidthMm,
        effectiveHeightMm,
        fontId,
        fontScale,
        showOuterFrame,
        showSoundwaves,
      });

      const url = URL.createObjectURL(pngBlob);
      const a = document.createElement("a");
      const safeName = `${studioRecipient}-${studioTitle}`
        .toLowerCase()
        .replace(/[^a-z0-9äöüß]+/gi, "-")
        .replace(/^-|-$/g, "");
      a.href = url;
      a.download = `lasergrbl-${effectiveWidthMm}x${effectiveHeightMm}mm-${safeName || "song"}-${suffix}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PNG-Export Fehler:", err);
      setErrorText(
        err instanceof Error
          ? err.message
          : "LaserGRBL-PNG konnte nicht erzeugt werden."
      );
    }
  }

  function handleLoadSongIntoStudio(song: SongRecord) {
    setStudioTitle(song.title);
    setStudioRecipient(song.recipient);
    setStudioSender(song.message || "Von Herzen gewidmet");
    setStudioSlug(song.slug);
    setCustomUrlOverride("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleCopyLink(slug: string) {
    const url = getPublicSongUrl(slug);
    await navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  async function handleCreateSong(e: React.FormEvent) {
    e.preventDefault();
    setErrorText("");
    setStatusText("");

    if (!file) {
      setErrorText("Bitte wähle eine MP3-Datei aus.");
      return;
    }

    setSubmitting(true);

    try {
      setStatusText("Bereite Upload vor...");
      const urlRes = await fetch("/api/admin/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "audio/mpeg",
        }),
      });

      const urlData = (await urlRes.json()) as {
        uploadUrl?: string;
        audioKey?: string;
        slug?: string;
        error?: string;
      };

      if (!urlRes.ok || !urlData.uploadUrl || !urlData.audioKey || !urlData.slug) {
        throw new Error(urlData.error || "Upload-URL konnte nicht erstellt werden.");
      }

      setStatusText("Lade MP3 zu Cloudflare R2 hoch...");
      const uploadRes = await fetch(urlData.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "audio/mpeg",
        },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error(`R2-Upload fehlgeschlagen (Status ${uploadRes.status}).`);
      }

      setStatusText("Speichere Song-Daten in D1...");
      const saveRes = await fetch("/api/admin/songs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: urlData.slug,
          recipient,
          title,
          message,
          lyrics,
          audio_key: urlData.audioKey,
        }),
      });

      const saveData = (await saveRes.json()) as { song?: SongRecord; error?: string };
      if (!saveRes.ok || !saveData.song) {
        throw new Error(saveData.error || "Song konnte nicht in D1 gespeichert werden.");
      }

      setSongs((prev) => [saveData.song!, ...prev]);
      handleLoadSongIntoStudio(saveData.song);

      setRecipient("");
      setTitle("");
      setMessage("");
      setLyrics("");
      setFile(null);
      const fileInput = document.getElementById("audio-file") as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";

      setStatusText("Song gespeichert und oben im Laser-Studio geladen!");
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : "Unbekannter Fehler.");
      setStatusText("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(song: SongRecord) {
    if (!confirm(`Song "${song.title}" für ${song.recipient} wirklich löschen?`)) return;

    try {
      const res = await fetch(`/api/admin/songs?id=${encodeURIComponent(song.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Löschen fehlgeschlagen.");
      }
      setSongs((prev) => prev.filter((s) => s.id !== song.id));
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : "Fehler beim Löschen.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-zinc-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Kopfzeile */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Music className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Mikrobi-Musik Studio &amp; Sculpfun S9 Laser-Generator
              </h1>
              <p className="text-sm text-zinc-400">
                Live-WYSIWYG-Editor für Schieferplatten (invertierter QR-Code &amp; LaserGRBL Line-by-Line)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/rechnung"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20 hover:text-amber-200"
            >
              <FileText className="h-4 w-4" />
              Rechnung erstellen
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Abmelden
            </button>
          </div>
        </header>

        {/* SEKTION 1: LIVE WYSIWYG SCHIEFER-STUDIO */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <h2 className="text-lg font-semibold text-white">
                Live-WYSIWYG Schiefer-Generator
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSlatePreviewMode((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-amber-500/50"
            >
              <Eye className="h-3.5 w-3.5 text-amber-400" />
              {slatePreviewMode
                ? "Ansicht: Schiefer-Optik (Gravur hell)"
                : "Ansicht: Laser-Vorlage (Schwarz = Laser AN)"}
            </button>
          </div>

          {/* Steuerungs-Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Spalte 1: Texte */}
            <div className="space-y-3.5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                1. Gravur-Texte &amp; QR-Ziel
              </h3>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Songtitel</label>
                <input
                  type="text"
                  value={studioTitle}
                  onChange={(e) => setStudioTitle(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Empfänger (Name unter „EIN PERSÖNLICHER SONG FÜR“)
                </label>
                <input
                  type="text"
                  value={studioRecipient}
                  onChange={(e) => setStudioRecipient(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Absender / Widmung (Variante A)
                </label>
                <input
                  type="text"
                  value={studioSender}
                  onChange={(e) => setStudioSender(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Song-Slug (https://mikrobi-musik.de/song/...)
                </label>
                <input
                  type="text"
                  value={studioSlug}
                  onChange={(e) => setStudioSlug(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-mono text-amber-300 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Spalte 2: Maße & Typografie */}
            <div className="space-y-3.5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5" />
                2. Plattenmaße &amp; Gravurbereich
              </h3>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Platte B (mm)</label>
                  <input
                    type="number"
                    min={70}
                    max={300}
                    value={widthMm}
                    onChange={(e) => setWidthMm(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Platte H (mm)</label>
                  <input
                    type="number"
                    min={70}
                    max={300}
                    value={heightMm}
                    onChange={(e) => setHeightMm(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-amber-300/90 mb-1">
                    Gravur B (mm)
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={widthMm}
                    value={effectiveWidthMm}
                    onChange={(e) => setEffectiveWidthMm(Number(e.target.value))}
                    className="w-full rounded-lg border border-amber-500/40 bg-zinc-900 px-2.5 py-1.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-amber-300/90 mb-1">
                    Gravur H (mm)
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={heightMm}
                    value={effectiveHeightMm}
                    onChange={(e) => setEffectiveHeightMm(Number(e.target.value))}
                    className="w-full rounded-lg border border-amber-500/40 bg-zinc-900 px-2.5 py-1.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "100×100 (Gravur 85×85)", w: 100, h: 100, ew: 85, eh: 85 },
                  { label: "90×90 (Gravur 76×76)", w: 90, h: 90, ew: 76, eh: 76 },
                  { label: "150×100 (Gravur 134×85)", w: 150, h: 100, ew: 134, eh: 85 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setWidthMm(preset.w);
                      setHeightMm(preset.h);
                      setEffectiveWidthMm(preset.ew);
                      setEffectiveHeightMm(preset.eh);
                    }}
                    className={`rounded-md px-2 py-1 text-[11px] border transition ${
                      widthMm === preset.w &&
                      heightMm === preset.h &&
                      effectiveWidthMm === preset.ew
                        ? "border-amber-500 bg-amber-500/20 text-amber-300"
                        : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Kalligrafie-Schriftart
                </label>
                <select
                  value={fontId}
                  onChange={(e) => setFontId(e.target.value as SlateFontId)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                >
                  {SLATE_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>Schriftgröße</span>
                  <span>{Math.round(fontScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.25}
                  step={0.05}
                  value={fontScale}
                  onChange={(e) => setFontScale(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            {/* Spalte 3: LaserGRBL & Geometrie-Optionen */}
            <div className="space-y-3.5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  3. LaserGRBL &amp; Elemente
                </h3>

                <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOuterFrame}
                    onChange={(e) => setShowOuterFrame(e.target.checked)}
                    className="rounded border-zinc-600 accent-amber-500"
                  />
                  <span>
                    4 Eck-Referenzpunkte ({effectiveWidthMm}×{effectiveHeightMm} mm)
                  </span>
                </label>

                <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSoundwaves}
                    onChange={(e) => setShowSoundwaves(e.target.checked)}
                    className="rounded border-zinc-600 accent-amber-500"
                  />
                  <span>Notenlinie mit Violinschlüssel</span>
                </label>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Optional: Abweichende Ziel-URL
                  </label>
                  <input
                    type="url"
                    value={customUrlOverride}
                    onChange={(e) => setCustomUrlOverride(e.target.value)}
                    placeholder={getPublicSongUrl(studioSlug)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/90 p-3 text-[11px] text-zinc-400 space-y-1 font-mono">
                <p className="text-zinc-300 font-sans font-semibold">
                  Nullpunkt-Versatz ab Plattenecke:
                </p>
                <p className="text-amber-300">
                  X +{(Math.max(0, widthMm - effectiveWidthMm) / 2).toFixed(1)} mm · Y +
                  {(Math.max(0, heightMm - effectiveHeightMm) / 2).toFixed(1)} mm
                </p>
                <p>Linie zu Linie · 10 L/mm · Speed 2000 · S-Max 1000</p>
              </div>
            </div>
          </div>

          {/* ZWEI-KACHEL LIVE-VORSCHAU (Variante A & Variante B) */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 pt-2">
            {/* Kachel A: Mit Absenderzeile */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                  Variante A · Mit Absenderzeile
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  Platte {widthMm}×{heightMm} · Gravur {effectiveWidthMm}×{effectiveHeightMm} mm
                </span>
              </div>

              <div
                className={`relative flex items-center justify-center rounded-xl p-6 min-h-[320px] border transition ${
                  slatePreviewMode
                    ? "bg-[#23262b] border-zinc-700 shadow-inner"
                    : "bg-white border-zinc-300"
                }`}
              >
                {renderingSvg && !svgWithSender ? (
                  <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
                ) : (
                  <div
                    className="w-full max-w-[300px] [&>svg]:w-full [&>svg]:h-auto drop-shadow-md"
                    style={
                      slatePreviewMode
                        ? { filter: "invert(0.92) hue-rotate(180deg)" }
                        : undefined
                    }
                    dangerouslySetInnerHTML={{ __html: svgWithSender }}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => triggerPngDownload(true, "mit-absender")}
                  disabled={!svgWithSender}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  LaserGRBL (.png)
                </button>
                <button
                  type="button"
                  onClick={() => triggerSvgDownload(true, "mit-absender")}
                  disabled={!svgWithSender}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Vektor (.svg)
                </button>
              </div>
            </div>

            {/* Kachel B: Ohne Absenderzeile */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                  Variante B · Ohne Absenderzeile
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  Platte {widthMm}×{heightMm} · Gravur {effectiveWidthMm}×{effectiveHeightMm} mm
                </span>
              </div>

              <div
                className={`relative flex items-center justify-center rounded-xl p-6 min-h-[320px] border transition ${
                  slatePreviewMode
                    ? "bg-[#23262b] border-zinc-700 shadow-inner"
                    : "bg-white border-zinc-300"
                }`}
              >
                {renderingSvg && !svgWithoutSender ? (
                  <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
                ) : (
                  <div
                    className="w-full max-w-[300px] [&>svg]:w-full [&>svg]:h-auto drop-shadow-md"
                    style={
                      slatePreviewMode
                        ? { filter: "invert(0.92) hue-rotate(180deg)" }
                        : undefined
                    }
                    dangerouslySetInnerHTML={{ __html: svgWithoutSender }}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => triggerPngDownload(false, "ohne-absender")}
                  disabled={!svgWithoutSender}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  LaserGRBL (.png)
                </button>
                <button
                  type="button"
                  onClick={() => triggerSvgDownload(false, "ohne-absender")}
                  disabled={!svgWithoutSender}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Vektor (.svg)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SEKTION 2: NEUEN SONG IN R2 & D1 ANLEGEN */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8 shadow-xl">
          <h2 className="text-lg font-semibold text-white mb-5">
            Neuen Song hochladen (Cloudflare R2 &amp; D1)
          </h2>

          <form onSubmit={handleCreateSong} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Empfänger (Name auf dem Untersetzer) *
                </label>
                <input
                  type="text"
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="z. B. William"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Songtitel *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="z. B. DJ Dino Bounce"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Persönliche Widmung / Absender (optional)
              </label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="z. B. Ein kleiner Song nur für dich – von Herzen!"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Songtext / Lyrics (optional, wird auf der Song-Seite angezeigt)
              </label>
              <textarea
                rows={4}
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                placeholder="Hier kannst du den Liedtext einfügen..."
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                MP3-Audiodatei *
              </label>
              <input
                id="audio-file"
                type="file"
                accept="audio/mpeg,audio/mp3,audio/*"
                required
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-zinc-300 file:mr-4 file:rounded-xl file:border-0 file:bg-zinc-800 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-amber-400 hover:file:bg-zinc-700"
              />
            </div>

            {errorText && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {errorText}
              </p>
            )}

            {statusText && (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                {statusText}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Wird verarbeitet...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Song speichern &amp; ins Laser-Studio übernehmen
                </>
              )}
            </button>
          </form>
        </section>

        {/* SEKTION 3: LISTE BESTEHENDER SONGS */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">
            Gespeicherte Songs ({songs.length})
          </h2>

          {loadingList ? (
            <div className="flex items-center gap-2 text-sm text-zinc-400 py-6">
              <Loader2 className="h-4 w-4 animate-spin" />
              Lade Songs aus D1...
            </div>
          ) : songs.length === 0 ? (
            <p className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 text-sm text-zinc-400">
              Noch keine Songs angelegt. Erstelle oben deinen ersten Untersetzer-Song!
            </p>
          ) : (
            <div className="space-y-3">
              {songs.map((song) => (
                <div
                  key={song.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-white">{song.title}</span>
                      <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-xs text-amber-300">
                        Für {song.recipient}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 font-mono">
                      /song/{song.slug} ·{" "}
                      {new Date(song.created_at).toLocaleDateString("de-DE")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleLoadSongIntoStudio(song)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
                      title="Song-Daten oben in den WYSIWYG-Laser-Editor laden"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Im Laser-Studio laden
                    </button>

                    <button
                      onClick={() => handleCopyLink(song.slug)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                      title="Song-Link kopieren"
                    >
                      {copiedSlug === song.slug ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Kopiert
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Link
                        </>
                      )}
                    </button>

                    <a
                      href={`/song/${song.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                      title="Öffentliche Song-Seite öffnen"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Vorschau
                    </a>

                    <button
                      onClick={() => handleDelete(song)}
                      className="inline-flex items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 p-2 text-red-400 transition hover:bg-red-500/20"
                      title="Song löschen"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}