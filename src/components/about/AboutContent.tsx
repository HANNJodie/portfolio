"use client";

import { useRef, useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  LinkedInIcon, MailIcon, PhoneIcon, DownloadIcon, OpenInNewIcon, ArrowLeftIcon, ArrowRightIcon,
  HeartIcon, PencilIcon, FootprintsIcon, FeatherIcon, ScissorsIcon, MusicIcon, FilmIcon,
  RocketIcon, WandIcon, GhostIcon, LeafIcon,
} from "@/components/ui/Icons";
import Recommendation from "@/components/about/Recommendation";

const EASE = [0.22, 1, 0.36, 1] as const;
const BASE_DELAY = 0.35;

const fromLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE, delay: BASE_DELAY } },
};

const fromRight = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE, delay: BASE_DELAY } },
};

// Cards below the fold play when scrolled into view, not on page load.
// `load` is the card's slot in the page-load sequence: a card already on
// screen at load still waits for it, so it never beats the cards above.
// Once that moment has passed, only `row` staggers cards entering together.
const IN_VIEW = { once: true, amount: 0.25 } as const;

type Stagger = { load: number; row: number; start: number };

const delayFor = ({ load, row, start }: Stagger) =>
  Math.max(row, BASE_DELAY + load - (performance.now() - start) / 1000);

const riseInView = {
  hidden: { opacity: 0, y: 32 },
  visible: (s: Stagger) => ({ opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE, delay: delayFor(s) } }),
};

const fromLeftInView = {
  hidden: { opacity: 0, x: -40 },
  visible: (s: Stagger) => ({ opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE, delay: delayFor(s) } }),
};

const fromBottom = (delay: number) => ({
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE, delay: BASE_DELAY + delay } },
});

// Even indexes form row 1, odd ones row 2 (see gamesRow1/2): the order spreads
// the hearted favourites across both rows.
const favoriteGames = [
  "Jusant",
  "Rayman Origins",
  "Gris",
  "Tomb Raider (2013)",
  "Alice Madness Returns",
  "Honkai: Star Rail",
  "Castle Crashers",
  "Minecraft",
  "Zelda: BOTW",
  "Zelda: Wind Waker",
  "The Last of Us",
  "Little Nightmares",
  "Control",
  "Trine 2"
];

// Jodie's favourites, highlighted with a heart.
const topGames = new Set(["Zelda: BOTW", "Gris", "Zelda: Wind Waker", "Rayman Origins", "Trine 2"]);

const hobbies = [
  { fr: "Dessin", en: "Drawing", icon: <PencilIcon /> },
  { fr: "Danse", en: "Dance", icon: <FootprintsIcon /> },
  { fr: "Écriture", en: "Writing", icon: <FeatherIcon /> },
  { fr: "Craft", en: "Craft", icon: <ScissorsIcon /> },
  { fr: "Musique", en: "Music", icon: <MusicIcon /> },
  { fr: "Cinéma", en: "Cinema", icon: <FilmIcon /> },
  { fr: "Sci-Fi", en: "Sci-Fi", icon: <RocketIcon /> },
  { fr: "Fantastique", en: "Fantasy", icon: <WandIcon /> },
  { fr: "Horreur", en: "Horror", icon: <GhostIcon /> },
  { fr: "Nature et Science", en: "Nature & Science", icon: <LeafIcon /> },
];

function getGamesMask(showLeft: boolean, showRight: boolean): string {
  if (showLeft && showRight)
    return "linear-gradient(to right, transparent 0%, black 15%, black 75%, transparent 100%)";
  if (showLeft)
    return "linear-gradient(to right, transparent 0%, black 15%)";
  if (showRight)
    return "linear-gradient(to right, black 75%, transparent 100%)";
  return "none";
}

export default function AboutContent({ locale }: { locale: "fr" | "en" }) {
  const t = useTranslations("about");
  const [start] = useState(() => performance.now());
  const at = (load: number, row: number): Stagger => ({ load, row, start });

  const gamesRow1Ref = useRef<HTMLDivElement>(null);
  const gamesRow2Ref = useRef<HTMLDivElement>(null);
  const [row1Scroll, setRow1Scroll] = useState({ left: false, right: true });
  const [row2Scroll, setRow2Scroll] = useState({ left: false, right: true });

  useEffect(() => {
    const rows: [HTMLDivElement | null, (s: { left: boolean; right: boolean }) => void][] = [
      [gamesRow1Ref.current, setRow1Scroll],
      [gamesRow2Ref.current, setRow2Scroll],
    ];

    const cleanups = rows.map(([strip, set]) => {
      if (!strip) return () => {};
      const check = () => {
        const { scrollLeft, clientWidth, scrollWidth } = strip;
        set({ left: scrollLeft > 4, right: scrollLeft + clientWidth < scrollWidth - 4 });
      };
      check();
      strip.addEventListener("scroll", check, { passive: true });
      window.addEventListener("resize", check, { passive: true });
      return () => {
        strip.removeEventListener("scroll", check);
        window.removeEventListener("resize", check);
      };
    });

    return () => cleanups.forEach((c) => c());
  }, []);

  const gamesRow1Mask = getGamesMask(row1Scroll.left, row1Scroll.right);
  const gamesRow2Mask = getGamesMask(row2Scroll.left, row2Scroll.right);
  const showGamesLeft = row1Scroll.left || row2Scroll.left;
  const showGamesRight = row1Scroll.right || row2Scroll.right;

  const gamesRow1 = favoriteGames.filter((_, i) => i % 2 === 0);
  const gamesRow2 = favoriteGames.filter((_, i) => i % 2 === 1);

  return (
    <div className="about">
      {/* Aurora blobs */}
      <div className="about__bg" aria-hidden>
        <div className="about__blob about__blob--1" />
        <div className="about__blob about__blob--2" />
        <div className="about__blob about__blob--3" />
      </div>

      {/* ── Bento 1 : Identity ─────────────────────────────────── */}
      <section className="about__section">
        <div className="about__bento about__bento--intro">
          {/* Photo */}
          <motion.div
            className="about__card about__card--photo"
            variants={fromLeft}
            initial="hidden"
            animate="visible"
          >
            <div className="about__photo-frame">
              <Image
                src="/images/ME/photo_cv_test_3_4k.webp"
                alt="Jodie Hann"
                fill
                quality={100}
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="about__photo-img about__photo-img--mobile"
                style={{ objectFit: "cover", objectPosition: "center 15%" }}
              />
              <Image
                src="/images/ME/photo_cv_test_4k.webp"
                alt="Jodie Hann"
                fill
                quality={100}
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="about__photo-img about__photo-img--desktop"
                style={{ objectFit: "cover", objectPosition: "center 15%" }}
              />
              <div className="about__photo-overlay" />
            </div>
            <span className="about__photo-badge">● {t("label")}</span>
            <span className="about__photo-location">Lyon, FR</span>
          </motion.div>

          {/* Identity */}
          <motion.div
            className="about__card about__card--identity"
            variants={fromRight}
            initial="hidden"
            animate="visible"
          >
            <p className="about__label">{t("label")}</p>
            <h1 className="about__title">{t("title")}</h1>
            <p className="about__bio about__bio--lead">{t("bio1")}</p>
          </motion.div>

          {/* Bio 2 */}
          <motion.div
            className="about__card about__card--bio about__card--bio-2"
            variants={fromBottom(0.3)}
            initial="hidden"
            animate="visible"
          >
            <span className="about__bio-icon" aria-hidden />
            <span className="about__card-num">02</span>
            <p className="about__bio">{t("bio2")}</p>
          </motion.div>

          {/* Bio 3 */}
          <motion.div
            className="about__card about__card--bio about__card--bio-3"
            variants={fromBottom(0.42)}
            initial="hidden"
            animate="visible"
          >
            <span className="about__card-num">03</span>
            <p className="about__bio">{t("bio3")}</p>
          </motion.div>
        </div>
      </section>

      {/* ── Bento 2 : CV + Interests ───────────────────────────── */}
      <section className="about__section">
        <div className="about__bento about__bento--skills">
          {/* CV — dark gradient hero card */}
          <motion.a
            href={locale === "en" ? "/documents/HANN_Jodie_CV_2026_Eng.pdf" : "/documents/HANN_Jodie_CV_2026.pdf"}
            target="_blank"
            rel="noopener noreferrer"
            className="about__card about__card--cv"
            variants={riseInView}
            custom={at(0.54, 0)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <div className="about__cv-glow" aria-hidden />
            <span className="about__card-eyebrow">{t("cv")}</span>
            <h2 className="about__card-title">{t("downloadCV")}</h2>
            <div className="about__card-action">
              <DownloadIcon />
              <span>PDF</span>
            </div>
          </motion.a>

          {/* Itch.io */}
          <motion.a
            href="https://jodie-hann.itch.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="about__card about__card--itch"
            variants={riseInView}
            custom={at(0.66, 0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <span className="about__card-eyebrow">{t("moreWork")}</span>
            <h3 className="about__card-title">{t("itchioPage")}</h3>
            <p className="about__card-desc">{t("moreWorkDesc")}</p>
            <div className="about__card-action">
              <span>{t("itchProfile")}</span>
              <OpenInNewIcon />
            </div>
          </motion.a>

          {/* Games */}
          <motion.div
            className="about__card about__card--games"
            variants={riseInView}
            custom={at(0.78, 0)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <span className="about__card-eyebrow">{t("favoriteGames")}</span>
            <div className="about__games-scroll">
              <div className="about__games-rows">
                <div
                  className="about__games-row"
                  ref={gamesRow1Ref}
                  style={{ WebkitMaskImage: gamesRow1Mask, maskImage: gamesRow1Mask }}
                >
                  {gamesRow1.map((game) => (
                    <span
                      key={game}
                      className={`about__tag about__tag--game${topGames.has(game) ? " about__tag--top" : ""}`}
                    >
                      {topGames.has(game) && <span className="about__tag-icon"><HeartIcon /></span>}
                      {game}
                    </span>
                  ))}
                </div>
                <div
                  className="about__games-row"
                  ref={gamesRow2Ref}
                  style={{ WebkitMaskImage: gamesRow2Mask, maskImage: gamesRow2Mask }}
                >
                  {gamesRow2.map((game) => (
                    <span
                      key={game}
                      className={`about__tag about__tag--game${topGames.has(game) ? " about__tag--top" : ""}`}
                    >
                      {topGames.has(game) && <span className="about__tag-icon"><HeartIcon /></span>}
                      {game}
                    </span>
                  ))}
                </div>
              </div>
              <div
                className="about__games-hint about__games-hint--left"
                aria-hidden="true"
                style={{ opacity: showGamesLeft ? 1 : 0, pointerEvents: "none" }}
              >
                <ArrowLeftIcon />
              </div>
              <div
                className="about__games-hint about__games-hint--right"
                aria-hidden="true"
                style={{ opacity: showGamesRight ? 1 : 0, pointerEvents: "none" }}
              >
                <ArrowRightIcon />
              </div>
            </div>
          </motion.div>

          {/* Hobbies */}
          <motion.div
            className="about__card about__card--hobbies"
            variants={riseInView}
            custom={at(0.9, 0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <span className="about__card-eyebrow">{t("hobbies")}</span>
            <div className="about__tags">
              {hobbies.map((hobby) => (
                <span key={hobby.en} className="about__tag">
                  <span className="about__tag-icon">{hobby.icon}</span>
                  {locale === "fr" ? hobby.fr : hobby.en}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Recommendation : LinkedIn endorsement from mentor ──── */}
      <Recommendation />

      {/* ── Bento 3 : Contact ──────────────────────────────────── */}
      <section className="about__section about__section--contact">
        <div className="about__bento about__bento--contact">
          <motion.div
            className="about__card about__card--contact-title"
            variants={fromLeftInView}
            custom={at(0.96, 0)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <span className="about__card-eyebrow">{locale === "fr" ? "Travaillons ensemble." : "Let's work together."}</span>
            <h2 className="about__card-title">
              {t("contact")}
            </h2>
          </motion.div>

          <motion.a
            href="https://www.linkedin.com/in/jodie-hann/"
            target="_blank"
            rel="noopener noreferrer"
            className="about__card about__card--contact about__card--contact-linkedin"
            variants={riseInView}
            custom={at(1.02, 0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <div className="about__contact-info">
              <LinkedInIcon />
              <div>
                <span className="about__contact-label">LinkedIn</span>
                <span className="about__contact-value">in/jodie-hann</span>
              </div>
            </div>
            <div className="about__contact-arrow"><OpenInNewIcon /></div>
          </motion.a>

          <motion.a
            href="mailto:jodieml.hann@gmail.com"
            className="about__card about__card--contact about__card--contact-mail"
            variants={riseInView}
            custom={at(1.14, 0.24)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <div className="about__contact-info">
              <MailIcon />
              <div>
                <span className="about__contact-label">Email</span>
                <span className="about__contact-value">jodieml.hann@gmail.com</span>
              </div>
            </div>
            <div className="about__contact-arrow"><OpenInNewIcon /></div>
          </motion.a>

          <motion.a
            href="tel:+33659823037"
            className="about__card about__card--contact about__card--contact-phone"
            variants={riseInView}
            custom={at(1.26, 0.36)}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
          >
            <div className="about__contact-info">
              <PhoneIcon />
              <div>
                <span className="about__contact-label">{locale === "fr" ? "Téléphone" : "Phone"}</span>
                <span className="about__contact-value">06 59 82 30 37</span>
              </div>
            </div>
            <div className="about__contact-arrow"><OpenInNewIcon /></div>
          </motion.a>
        </div>
      </section>
    </div>
  );
}
