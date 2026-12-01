import React, { useEffect, useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { SolvaneLogoMark } from './SolvaneLogo';
import { formatEgp } from '../utils/format';

interface HeroSectionProps {
  cartCount: number;
  cartSubtotalEgp: number;
  onOpenCart: () => void;
  onScrollToSection: (sectionId: string) => void;
}

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_153246_e82ad014-d624-4cfb-8c32-fa968f07f47f.mp4';

const LINE_1_WORDS = ['نُطوّر'];
const LINE_2_WORDS = ['علوم', 'الخلية', 'والأحياء'];
const LINE_3_WORDS = ['لتجديد', 'كل', 'حياة.'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  cartCount,
  cartSubtotalEgp,
  onOpenCart,
  onScrollToSection,
}) => {
  const [showLoader, setShowLoader] = useState(true);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const vid1Ref = useRef<HTMLVideoElement | null>(null);
  const vid2Ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setShowLoader(false);
      document.documentElement.classList.remove('js-intro');
      return;
    }

    document.documentElement.classList.add('js-intro');

    let started = false;
    let rafId = 0;
    let videoStartTimer = 0;
    let failsafeTimer = 0;

    const startSeamlessLoop = () => {
      const v1 = vid1Ref.current;
      const v2 = vid2Ref.current;
      if (!v1 || !v2) return;

      const FADE = 1.2;
      let cur: HTMLVideoElement = v1;
      let nxt: HTMLVideoElement = v2;
      let busy = false;

      const tick = () => {
        if (
          !busy &&
          cur.duration &&
          !Number.isNaN(cur.duration) &&
          cur.currentTime >= cur.duration - FADE
        ) {
          busy = true;
          nxt.getAnimations().forEach((a) => a.cancel());
          nxt.style.opacity = '0';
          nxt.currentTime = 0;
          nxt.style.zIndex = '2';
          cur.style.zIndex = '1';

          nxt
            .play()
            .then(() => {
              const fadeAnim = nxt.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: 1200,
                easing: 'ease-in-out',
                fill: 'forwards',
              });
              fadeAnim.onfinish = () => {
                nxt.style.opacity = '1';
                cur.pause();
                const tmp = cur;
                cur = nxt;
                nxt = tmp;
                busy = false;
              };
            })
            .catch(() => {
              busy = false;
            });
        }
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    const startIntro = () => {
      if (started) return;
      started = true;
      window.clearTimeout(failsafeTimer);

      const heroEl = heroRef.current;
      const loaderEl = loaderRef.current;
      if (!heroEl) {
        document.documentElement.classList.remove('js-intro');
        setShowLoader(false);
        return;
      }

      const anims: Animation[] = [];

      if (loaderEl) {
        const loaderAnim = loaderEl.animate(
          [
            { clipPath: 'inset(0 0 0 0)' },
            { clipPath: 'inset(100% 0 0 0)' },
          ],
          {
            delay: 750,
            duration: 600,
            easing: 'cubic-bezier(.65,0,.35,1)',
            fill: 'forwards',
          }
        );
        loaderAnim.pause();
        loaderAnim.onfinish = () => setShowLoader(false);
        anims.push(loaderAnim);
      }

      const wordDelays = [1100, 1280, 1440, 1590, 1740, 1890, 2040];
      const wordSpans = heroEl.querySelectorAll<HTMLElement>('.w > span');
      wordSpans.forEach((span, idx) => {
        const a = span.animate(
          [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
          {
            delay: wordDelays[idx] ?? 1100 + idx * 140,
            duration: 700,
            easing: 'cubic-bezier(.16,1,.3,1)',
            fill: 'forwards',
          }
        );
        a.pause();
        anims.push(a);
      });

      const fadeEls = heroEl.querySelectorAll<HTMLElement>('.hero-fade');
      fadeEls.forEach((el, i) => {
        const a = el.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            delay: 1300 + i * 75,
            duration: 800,
            easing: 'cubic-bezier(.16,1,.3,1)',
            fill: 'forwards',
          }
        );
        a.pause();
        anims.push(a);
      });

      const ruleEl = heroEl.querySelector<HTMLElement>('.hero-rule');
      if (ruleEl) {
        const ruleAnim = ruleEl.animate(
          [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          {
            delay: 1650,
            duration: 900,
            easing: 'cubic-bezier(.65,0,.35,1)',
            fill: 'forwards',
          }
        );
        ruleAnim.pause();
        anims.push(ruleAnim);
      }

      anims.forEach((a) => a.play());

      const lastAnim = anims[anims.length - 1];
      if (lastAnim) {
        lastAnim.onfinish = () => {
          document.documentElement.classList.remove('js-intro');
        };
      }

      videoStartTimer = window.setTimeout(() => {
        const v1 = vid1Ref.current;
        if (v1) {
          v1.play()
            .then(() => startSeamlessLoop())
            .catch(() => {
              // Poster plate remains seamlessly visible if autoplay is restricted
            });
        }
      }, 750);
    };

    const fontRace = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 1000)),
    ]);
    fontRace.then(startIntro);
    failsafeTimer = window.setTimeout(startIntro, 1800);

    return () => {
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(videoStartTimer);
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('js-intro');
    };
  }, []);

  const handleVideoLoaded = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    e.currentTarget.classList.add('on');
  };

  return (
    <>
      {showLoader && (
        <div
          ref={loaderRef}
          aria-hidden="true"
          className="solvane-loader fixed inset-0 z-50 bg-[#0d0704] grid place-items-center"
        >
          <SolvaneLogoMark className="w-[34px] h-[34px] solvane-spin" />
          <div className="absolute bottom-7 inset-x-0 text-center font-ruqaa text-base text-[#fbeee3] tracking-wide">
            سولفين للعلوم
          </div>
        </div>
      )}

      <section
        ref={heroRef}
        className="solvane-hero flex flex-col justify-between"
        aria-label="الواجهة الرئيسية لمختبر ومتجر سولفين"
      >
        {/* Background Layer: Poster + Dual Crossfading Cracking DNA Videos */}
        <div className="solvane-bg">
          <video
            ref={vid1Ref}
            id="vid"
            src={VIDEO_URL}
            crossOrigin="anonymous"
            muted
            playsInline
            preload="auto"
            onLoadedData={handleVideoLoaded}
          />
          <video
            ref={vid2Ref}
            id="vid2"
            src={VIDEO_URL}
            crossOrigin="anonymous"
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            style={{ transition: 'none' }}
          />
        </div>

        {/* Contrast Scrim */}
        <div className="solvane-shade" />

        {/* Top Bar Contract: 3 Zones (Brand — Nav Links — Primary Action) */}
        <header className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 pt-5 sm:pt-7 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark with Difference Blend */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="سولفين الرئيسية"
            className="hero-fade flex items-center gap-3 text-[#fbeee3] mix-blend-difference whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f1b98a] rounded-md"
          >
            <SolvaneLogoMark className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <span className="font-ruqaa text-2xl sm:text-[28px] leading-none pt-1">
              سولفين
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hero-fade hidden lg:flex items-center gap-7 px-6 h-11 rounded-2xl border border-[#fbeee3]/20 bg-[#150a05]/45 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => onScrollToSection('catalog')}
              className="text-sm text-[#fbeee3]/90 hover:text-[#fbeee3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              المتجر العلمي
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('study-hub')}
              className="text-sm text-[#fbeee3]/90 hover:text-[#fbeee3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              مختبر الأحياء
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('payment-methods')}
              className="text-sm text-[#fbeee3]/90 hover:text-[#fbeee3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              خيارات الدفع المصرية
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('about-solvane')}
              className="text-sm text-[#fbeee3]/90 hover:text-[#fbeee3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              عن سولفين
            </button>
          </nav>

          {/* Zone 3: Primary Action (Cart Drawer Trigger) */}
          <div className="hero-fade flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="فتح سلة المشتريات"
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-[#fbeee3]/25 bg-[#150a05]/65 hover:bg-[#1e1008] text-[#fbeee3] transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-md"
            >
              <ShoppingBag className="w-4 h-4 text-[#f1b98a]" />
              <span className="text-sm font-medium">السلة</span>
              <span className="text-xs text-[#f1b98a] tabular-nums">
                ({cartCount})
              </span>
              {cartCount > 0 && (
                <span className="hidden sm:inline text-xs text-[#fbeee3]/75 tabular-nums border-r border-[#fbeee3]/20 pr-2">
                  {formatEgp(cartSubtotalEgp)}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Center-Lower Editorial Hero Grid */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 pb-7 sm:pb-10 pt-4 flex flex-col justify-end flex-1">
          {/* Headline + Inline Lab Photo Card */}
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6 sm:mb-8">
            <h1
              aria-label="نطوّر علوم الخلية والأحياء لتجديد كل حياة"
              className="font-ruqaa text-[#fbeee3] mix-blend-difference select-none max-w-4xl"
              style={{
                fontSize: 'clamp(2.5rem, 6.1vw, 5.5rem)',
                lineHeight: 1.24,
              }}
            >
              <span className="block text-[#f1b98a]">
                {LINE_1_WORDS.map((word) => (
                  <span key={word} className="w">
                    <span>{word}</span>
                  </span>
                ))}
              </span>
              <span className="block sm:pr-12 lg:pr-24">
                {LINE_2_WORDS.map((word, idx) => (
                  <React.Fragment key={word}>
                    <span className="w">
                      <span>{word}</span>
                    </span>
                    {idx < LINE_2_WORDS.length - 1 && <span className="sp" />}
                  </React.Fragment>
                ))}
              </span>
              <span className="block">
                {LINE_3_WORDS.map((word, idx) => (
                  <React.Fragment key={word}>
                    <span className="w">
                      <span>{word}</span>
                    </span>
                    {idx < LINE_3_WORDS.length - 1 && <span className="sp" />}
                  </React.Fragment>
                ))}
              </span>
            </h1>

            {/* Inline Photo Card (lab scientist) */}
            <button
              type="button"
              onClick={() => onScrollToSection('study-hub')}
              className="hero-fade group flex items-center justify-between gap-3 w-full max-w-[330px] h-[76px] rounded-xl border border-[#fbeee3]/22 bg-[#150a05]/45 hover:bg-[#150a05]/70 backdrop-blur-md overflow-hidden transition-colors text-right cursor-pointer shrink-0"
            >
              <div
                className="ph lab w-[104px] h-full shrink-0"
                role="img"
                aria-label="باحثة في مختبر الأحياء أمام المجهر"
              />
              <div className="flex-1 pr-1">
                <p className="text-sm leading-snug text-[#fbeee3] font-medium">
                  من الخلية إلى
                  <br />
                  تفوقك الدراسي.
                </p>
              </div>
              <div className="w-11 h-11 ml-3 rounded-lg border border-[#fbeee3]/22 bg-[#150a05]/65 grid place-items-center group-hover:border-[#f1b98a]/60 transition-colors shrink-0">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className="w-4 h-4 -scale-x-100"
                  aria-hidden="true"
                >
                  <path
                    d="M6 14 14 6M7 6h7v7"
                    stroke="#fbeee3"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </button>
          </div>

          {/* Hairline Rule */}
          <div className="hero-rule w-full h-px bg-[#fbeee3]/22 origin-right mb-6 sm:mb-8" />

          {/* Bottom Row: Duo Card + 2 Tabular Stats + Copy + Cream CTA */}
          <div className="grid grid-cols-1 md:grid-cols-12 items-end gap-6">
            {/* Duo Card + Stats */}
            <div className="md:col-span-6 lg:col-span-5 flex items-center gap-5 sm:gap-7">
              <div className="hero-fade w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden border border-[#fbeee3]/18 shrink-0">
                <div
                  className="ph duo w-full h-full"
                  role="img"
                  aria-label="حياة صحية وأبحاث خلوية متطورة"
                />
              </div>

              <div className="flex items-stretch gap-5 sm:gap-7">
                <div className="hero-fade">
                  <div className="text-3xl sm:text-4xl font-light text-[#fbeee3] tabular-nums leading-none">
                    82%
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#fbeee3]/55 mt-2 tracking-wide">
                    دقة المجاهر والشرائح
                  </div>
                  <p className="hidden sm:block text-xs text-[#fbeee3]/80 mt-2.5 leading-relaxed">
                    عينات أوضح
                    <br />
                    لدراسة علمية متقنة.
                  </p>
                </div>

                <div className="hero-fade w-px bg-[#fbeee3]/20 self-stretch my-1" />

                <div className="hero-fade">
                  <div className="text-3xl sm:text-4xl font-light text-[#fbeee3] tabular-nums leading-none">
                    4–6
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#fbeee3]/55 mt-2 tracking-wide">
                    سنوات ضمان أكاديمي
                  </div>
                  <p className="hidden sm:block text-xs text-[#fbeee3]/80 mt-2.5 leading-relaxed">
                    دعم معامل المدارس
                    <br />
                    وطلاب الطب والعلوم.
                  </p>
                </div>
              </div>
            </div>

            {/* Body Copy */}
            <div className="hero-fade md:col-span-6 lg:col-span-4">
              <p className="text-sm sm:text-base text-[#fbeee3]/90 leading-relaxed">
                <span className="underline underline-offset-4 decoration-[#f1b98a]/60">
                  نكشف أسرار الحمض النووي والخلايا
                </span>{' '}
                عبر أدوات معملية ومجسمات دراسية أصلية تصلك لجميع محافظات مصر بالجنيه المصري.
              </p>
            </div>

            {/* Cream CTA */}
            <div className="hero-fade md:col-span-12 lg:col-span-3 flex lg:justify-end">
              <button
                type="button"
                onClick={() => onScrollToSection('catalog')}
                className="group flex items-center justify-between gap-5 h-[52px] pr-6 pl-1.5 rounded-[14px] bg-[#f6ece2] text-[#1d110a] font-medium text-sm sm:text-base transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-0.5 cursor-pointer w-full sm:w-auto"
              >
                <span>تسوّق أدوات الأحياء</span>
                <span className="w-11 h-[42px] rounded-[10px] bg-white grid place-items-center shrink-0">
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="w-4 h-4 -scale-x-100"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 14 14 6M7 6h7v7"
                      stroke="#1d110a"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
