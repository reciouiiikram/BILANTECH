import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Maximize2,
  Minimize2,
  Lightbulb,
  LayoutGrid,
} from 'lucide-react';
import { slides } from '@/data/pitchDeck';

export function PitchDeck() {
  const [current, setCurrent] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(true);
  const [gridOpen, setGridOpen] = useState(false);

  const total = slides.length;
  const slide = slides[current];

  const goNext = useCallback(() => {
    setCurrent((c) => Math.min(c + 1, total - 1));
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrent((c) => Math.max(c - 1, 0));
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = document.getElementById('pitch-root');
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setFullscreen(false)).catch(() => {});
    }
  }, []);

  useEffect(() => {
    function onFsChange() {
      setFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Home') {
        setCurrent(0);
      } else if (e.key === 'End') {
        setCurrent(total - 1);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'n') {
        setShowNotes((s) => !s);
      } else if (e.key === 'Escape') {
        setGridOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, toggleFullscreen, total]);

  return (
    <div id="pitch-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <FlaskConical className="w-5 h-5 text-slate-950" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Bilan Tech</p>
            <p className="text-[11px] text-slate-400">Pitch Deck · {current + 1}/{total}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setGridOpen(true)}
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 transition-colors"
            title="Vue grille"
          >
            <LayoutGrid className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setShowNotes((s) => !s)}
            className={`p-2 rounded-lg transition-colors ${showNotes ? 'text-teal-300 bg-teal-500/10' : 'text-slate-300 hover:bg-white/10'}`}
            title="Notes du présentateur (N)"
          >
            <Lightbulb className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 transition-colors"
            title="Plein écran (F)"
          >
            {fullscreen ? <Minimize2 className="w-4.5 h-4.5" /> : <Maximize2 className="w-4.5 h-4.5" />}
          </button>
        </div>
      </header>

      {/* Slide area */}
      <main className="flex-1 flex items-center justify-center px-6 py-10 overflow-hidden">
        <div
          key={slide.id}
          className="w-full max-w-5xl animate-[fadeSlide_0.5s_ease-out]"
          style={{ animationName: 'fadeSlide' }}
        >
          <SlideContent slide={slide} />
        </div>
      </main>

      {/* Speaker notes */}
      {showNotes && (
        <div className="mx-auto w-full max-w-5xl px-6 pb-4">
          <div className="rounded-xl border border-teal-500/20 bg-teal-500/5 px-4 py-3 flex gap-3">
            <Lightbulb className="w-4 h-4 text-teal-300 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-teal-300/80 font-semibold mb-1">Notes du présentateur</p>
              <p className="text-sm text-slate-300 leading-relaxed">{slide.speakerNotes}</p>
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav */}
      <footer className="flex items-center justify-between px-6 py-4 border-t border-white/5 bg-slate-900/80">
        <button
          onClick={goPrev}
          disabled={current === 0}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          Précédent
        </button>

        <div className="flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all ${
                i === current ? 'w-6 bg-teal-400' : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
              title={`Diapo ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={current === total - 1}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Suivant
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* Grid overlay */}
      {gridOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex flex-col"
          onClick={() => setGridOpen(false)}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
            <h2 className="text-lg font-semibold">Toutes les diapositives</h2>
            <button
              onClick={() => setGridOpen(false)}
              className="px-3 py-1.5 rounded-lg text-sm text-slate-300 hover:bg-white/10 transition-colors"
            >
              Fermer
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrent(i);
                  setGridOpen(false);
                }}
                className={`text-left rounded-xl border p-4 transition-all ${
                  i === current
                    ? 'border-teal-400 bg-teal-500/10'
                    : 'border-white/10 bg-white/5 hover:border-teal-400/40 hover:bg-white/10'
                }`}
              >
                <p className="text-[10px] uppercase tracking-wider text-teal-300/70 font-semibold mb-1">
                  {String(i + 1).padStart(2, '0')} · {s.kicker}
                </p>
                <p className="text-sm font-medium text-slate-100 line-clamp-3">{s.title}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}

function SlideContent({ slide }: { slide: (typeof slides)[number] }) {
  if (slide.highlight) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 mb-8 shadow-2xl shadow-teal-500/30">
          <FlaskConical className="w-10 h-10 text-slate-950" />
        </div>
        <p className="text-sm uppercase tracking-[0.2em] text-teal-300/80 font-semibold mb-4">
          {slide.kicker}
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-white via-teal-50 to-teal-200 bg-clip-text text-transparent">
          {slide.title}
        </h1>
        {slide.subtitle && (
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">{slide.subtitle}</p>
        )}
        <div className="max-w-md mx-auto space-y-2.5">
          {slide.bullets.map((b, i) => (
            <div key={i} className="flex items-center justify-center gap-2 text-sm">
              {b.label && <span className="text-teal-300/70 font-medium">{b.label} :</span>}
              <span className="text-slate-300">{b.text}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-teal-400/70 font-semibold mb-3">{slide.kicker}</p>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">{slide.title}</h2>
      {slide.subtitle && <p className="text-base text-slate-400 mb-6 leading-relaxed">{slide.subtitle}</p>}
      <div className={`grid gap-6 mt-6 ${slide.visualIdea ? 'lg:grid-cols-[1.15fr_0.85fr]' : ''}`}>
        <div className="space-y-3">
          {slide.bullets.map((b, i) => (
            <div key={i} className="flex gap-3">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-400 flex-shrink-0" />
              <p className="text-[15px] leading-relaxed text-slate-200">
                {b.label && <span className="font-semibold text-teal-300">{b.label} : </span>}
                {b.text}
              </p>
            </div>
          ))}
        </div>

        {slide.visualIdea && (
          <div className="rounded-2xl border border-teal-500/20 bg-gradient-to-br from-teal-500/10 to-cyan-500/5 p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-teal-300" />
              </div>
              <p className="text-xs uppercase tracking-wider text-teal-300/80 font-semibold">Idée de visuel</p>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{slide.visualIdea}</p>
          </div>
        )}
      </div>
    </div>
  );
}
