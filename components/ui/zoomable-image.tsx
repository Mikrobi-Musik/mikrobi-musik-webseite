"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { ZoomIn, X } from "lucide-react"

interface ZoomableImageProps {
  src: string
  alt: string
  caption?: string
  sizes?: string
  className?: string
}

export function ZoomableImage({
  src,
  alt,
  caption,
  sizes = "200px",
  className = "",
}: ZoomableImageProps) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }

    document.addEventListener("keydown", handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsOpen(true)
        }}
        aria-label={`${alt} vergrößern`}
        className={`group relative block overflow-hidden cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-gold ${className}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-110"
        />

        {/* Dezenter Hover-Hinweis */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/25"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 rounded-full border border-gold/40 bg-black/75 px-2 py-1 text-[11px] font-medium text-gold opacity-85 shadow-md backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:opacity-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Vergrößern</span>
        </span>
      </button>

      {/* Vollbild-Lightbox per Portal direkt über der gesamten Seite */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 sm:p-8 backdrop-blur-md animate-in fade-in duration-200"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Vorschau schließen"
              className="fixed right-4 top-4 sm:right-6 sm:top-6 z-[110] flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-black/80 text-foreground transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] max-w-2xl flex-col items-center"
            >
              <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-black shadow-[0_0_50px_rgba(209,164,61,0.25)]">
                <Image
                  src={src}
                  alt={alt}
                  width={900}
                  height={1200}
                  className="max-h-[78vh] w-auto object-contain"
                  priority
                />
              </div>

              {caption && (
                <p className="mt-3 text-center text-xs sm:text-sm text-foreground/90 bg-black/70 px-4 py-2 rounded-full border border-border/60">
                  {caption}
                </p>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}