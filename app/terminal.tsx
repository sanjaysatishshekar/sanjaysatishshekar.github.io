"use client";

import { useEffect, useState } from "react";

const terminalText = `const sanjay = {
  role: "Software Engineer",
  focus: ["distributed systems", "AI systems"],
  currently: "Walmart Global Tech",
  previously: "Apple Inc",
  coffee: true,
};`;

export default function Terminal() {
  const [visibleLength, setVisibleLength] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisibleLength(terminalText.length);
      return;
    }

    let index = 0;
    let timer = 0;

    const tick = () => {
      index += 1;
      setVisibleLength(index);

      if (index >= terminalText.length) {
        timer = window.setTimeout(() => {
          index = 0;
          setVisibleLength(0);
          timer = window.setTimeout(tick, 350);
        }, 2600);
      } else {
        timer = window.setTimeout(tick, 24);
      }
    };

    timer = window.setTimeout(tick, 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="intro__terminal">
      <div className="intro__terminal-bar">
        <span className="intro__terminal-dot intro__terminal-dot--red" />
        <span className="intro__terminal-dot intro__terminal-dot--yellow" />
        <span className="intro__terminal-dot intro__terminal-dot--green" />
        <span>aboutMe.js</span>
      </div>
      <pre className="intro__terminal-code">
        {terminalText.slice(0, visibleLength)}
        <span className="intro__terminal-cursor" aria-hidden="true">▌</span>
      </pre>
    </div>
  );
}
