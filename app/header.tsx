"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import Switch from "./switch";
import { emailAddress } from "./social";
import Constellation from "./constellation";
import Terminal from "./terminal";

export default function Header() {
  const [waveKey, setWaveKey] = useState(0);

  useEffect(() => {
    setWaveKey(1);
  }, []);

  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const sections = ["about", "experience", "skills", "play"]
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="intro">
      <nav className="site-nav" aria-label="Main navigation">
        <Link className="site-nav__brand" href="#top" aria-label="Back to top">
          SS.
        </Link>
        <div className="site-nav__right">
          <div className="site-nav__links">
            <Link href="#about" className={activeSection === "about" ? "is-active" : undefined} aria-current={activeSection === "about" ? "true" : undefined}>About</Link>
            <Link href="#experience" className={activeSection === "experience" ? "is-active" : undefined} aria-current={activeSection === "experience" ? "true" : undefined}>Experience</Link>
            <Link href="#skills" className={activeSection === "skills" ? "is-active" : undefined} aria-current={activeSection === "skills" ? "true" : undefined}>Skills</Link>
            <Link href="#play" className={activeSection === "play" ? "is-active" : undefined} aria-current={activeSection === "play" ? "true" : undefined}>Play</Link>
            <Link
              className="site-nav__contact"
              href={`mailto:${emailAddress}`}
            >
              Contact
            </Link>
          </div>
          <Switch />
        </div>
      </nav>

      <div className="intro__body">
      <div className="intro__content" id="top">
        <p className="eyebrow">Software Engineer · AI Engineer · Cloud · Full-stack</p>
        <h1 className="intro__hello">
          Hello!
          <button
            key={waveKey}
            className="emoji wave-hand is-waving"
            type="button"
            aria-label="Wave hello"
            onClick={() => setWaveKey((currentKey) => currentKey + 1)}
          />
        </h1>
        <h2 className="intro__tagline">
          I&apos;m <span className="name">Sanjay Satish Shekar</span>.{" "}
          <span className="intro__tagline-break">I build</span>
          <br />
          <span className="nowrap">high-performance</span> distributed systems
          <br />
          <span className="intro__tagline-end">
            and AI systems.
            <img
              className="emoji technologist"
              src="/emojis/technologist.png"
              alt=""
            />
          </span>
        </h2>
        <p className="intro__summary">
          Software engineer focused on scalable applications, cloud platforms,
          and products that make complex things feel simple.
        </p>
        <div className="intro__actions">
          <Link className="button button--primary" href="#experience">
            View my experience <span className="button__arrow button__arrow--down" aria-hidden="true">↓</span>
          </Link>
          <Link
            className="button button--secondary"
            href={`mailto:${emailAddress}`}
          >
            Let&apos;s connect <span className="button__arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="intro__visual">
        <div className="intro__visual-terminal" aria-hidden="true">
          <Terminal />
        </div>
        <div className="intro__visual-constellation">
          <Constellation />
        </div>
      </div>
      </div>
    </header>
  );
}
