"use client";

// Hero for News detail pages. Matches the hero used by landing pages
// (components/articles/ArticleLandingClient.tsx) so both article types look the same.

import React, { useState } from "react";
import { Calendar, Check, ChevronDown, Clock, Send, Share2, Tag } from "lucide-react";

const LABELS = {
  en: {
    cta: "Free 1-on-1 Consultation",
    share: "Share",
    copied: "Copied!",
    read: (m: number) => `${m} min read`,
    scroll: "Scroll to Explore",
    locale: "en-US",
  },
  cn: {
    cta: "1对1投资顾问免费对接",
    share: "分享",
    copied: "已复制!",
    read: (m: number) => `约 ${m} 分钟阅读`,
    scroll: "Scroll to Explore",
    locale: "zh-CN",
  },
};

interface NewsHeroProps {
  title: string;
  summary?: string | null;
  category?: string | null;
  date?: string | null;
  cover?: string | null;
  coverMobile?: string | null;
  content?: string | null;
  lang: "en" | "cn";
  ctaHref?: string;
}

export default function NewsHero({
  title,
  summary,
  category,
  date,
  cover,
  coverMobile,
  content,
  lang,
  ctaHref = "/#contact",
}: NewsHeroProps) {
  const [copied, setCopied] = useState(false);
  const t = LABELS[lang];

  const plainTitle = title.replace(/<[^>]+>/g, "");
  const mobileCover = coverMobile || cover || "";

  const formatDate = (d?: string | null) => {
    if (!d) return "";
    const parsed = new Date(d);
    if (isNaN(parsed.getTime())) return d;
    return parsed.toLocaleDateString(t.locale, { year: "numeric", month: "long", day: "numeric" });
  };

  const text = (content || "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ");
  // Chinese has no spaces between words: count CJK characters (~400 per minute) plus latin words.
  const cjkChars = (text.match(/[㐀-鿿]/g) || []).length;
  const latinWords = text.replace(/[㐀-鿿]/g, " ").split(/\s+/).filter(Boolean).length;
  const readMins = Math.max(1, Math.ceil(latinWords / 200 + cjkChars / 400));

  const copyLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <>
      <style>{`
        @keyframes nh-fade-in { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .nh-fade-in { animation: nh-fade-in 0.5s ease-out forwards; }
        @keyframes nh-hero-in { from{opacity:0;transform:scale(1.04)} to{opacity:1;transform:scale(1)} }
        .nh-hero-img { animation: nh-hero-in 1.2s ease-out forwards; }
        .nh-overlay {
          background: linear-gradient(to top,
            rgba(3,7,18,0.88) 0%, rgba(3,7,18,0.72) 18%, rgba(3,7,18,0.48) 38%,
            rgba(3,7,18,0.24) 56%, rgba(3,7,18,0.08) 72%, rgba(3,7,18,0) 86%);
        }
        @media (min-width: 640px) {
          .nh-overlay {
            background:
              linear-gradient(78deg,
                rgba(3,7,18,0.82) 0%, rgba(3,7,18,0.7) 16%, rgba(3,7,18,0.54) 30%,
                rgba(3,7,18,0.36) 44%, rgba(3,7,18,0.2) 58%, rgba(3,7,18,0.08) 72%, rgba(3,7,18,0) 88%),
              linear-gradient(to top, rgba(3,7,18,0.6) 0%, rgba(3,7,18,0) 26%);
          }
        }
        @media (max-width: 639px) {
          .nh-summary { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
        }
        @media (prefers-reduced-motion: reduce) {
          .nh-fade-in, .nh-hero-img { animation: none; }
        }
      `}</style>

      <header className="relative w-full overflow-hidden bg-gray-950 min-h-[calc(100svh-3.5rem)] md:min-h-[calc(100svh-5rem)] flex items-center justify-center">
        <picture className="absolute inset-0 z-0 block w-full h-full nh-hero-img">
          {cover && <source media="(min-width: 768px)" srcSet={cover} />}
          <img src={mobileCover} alt={plainTitle} className="w-full h-full object-cover" />
        </picture>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 z-[1] opacity-[0.04]"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'60\' height=\'60\'%3E%3Cpath d=\'M 60 0 L 0 0 0 60\' fill=\'none\' stroke=\'white\' stroke-width=\'1\'/%3E%3C/svg%3E")',
          }}
        />

        <div className="nh-overlay absolute inset-0 z-[2] pointer-events-none" />

        <div className="container mx-auto px-5 sm:px-4 z-10 pb-24 pt-16 self-end sm:self-center sm:py-24">
          <div className="max-w-full sm:max-w-xl md:max-w-5xl nh-fade-in">
            <div className="w-10 h-1 bg-primary rounded-full mb-5" />

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-5 text-[11px]">
              {category && (
                <span className="bg-primary text-white font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg shadow-primary/25">
                  <Tag size={11} /> {category}
                </span>
              )}
              {date && (
                <span className="text-white/90 flex items-center gap-1.5 font-medium bg-black/30 border border-white/20 backdrop-blur-md px-3 py-1.5 rounded-full">
                  <Calendar size={11} /> {formatDate(date)}
                </span>
              )}
              <span className="text-white/90 flex items-center gap-1.5 font-medium bg-black/30 border border-white/20 backdrop-blur-md px-3 py-1.5 rounded-full">
                <Clock size={11} /> {t.read(readMins)}
              </span>
            </div>

            <h1
              className="text-[1.7rem] sm:text-4xl md:text-5xl font-black text-white leading-[1.15] mb-4 sm:mb-5 max-w-4xl tracking-tight drop-shadow-lg"
              style={{ textWrap: "balance" } as React.CSSProperties}
            >
              {plainTitle}
            </h1>

            {summary && (
              <p className="nh-summary text-white/75 text-[15px] sm:text-lg leading-relaxed max-w-3xl mb-6 sm:mb-8 whitespace-pre-line">
                {summary.replace(/<[^>]+>/g, "")}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href={ctaHref}
                data-track="cta_click"
                className="inline-flex items-center gap-2 bg-primary text-white font-bold px-6 py-3.5 rounded-full hover:bg-red-700 hover:-translate-y-0.5 transition-all shadow-xl shadow-primary/40 text-sm"
              >
                <Send size={14} /> {t.cta}
              </a>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-3.5 rounded-full transition-all border border-white/20 backdrop-blur-md text-sm"
              >
                {copied ? (
                  <>
                    <Check size={14} /> {t.copied}
                  </>
                ) : (
                  <>
                    <Share2 size={14} /> {t.share}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div
          onClick={() => window.scrollBy({ top: window.innerHeight - 80, behavior: "smooth" })}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
        >
          <span className="text-[9px] uppercase tracking-[0.3em] font-medium text-white drop-shadow-md">{t.scroll}</span>
          <ChevronDown size={28} className="text-white animate-bounce drop-shadow" />
        </div>
      </header>
    </>
  );
}
