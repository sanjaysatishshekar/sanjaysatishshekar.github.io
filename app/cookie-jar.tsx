"use client";

import { useEffect, useRef, useState } from "react";

const cookies = [
  { x: 48, y: 105, rotate: -12 },
  { x: 68, y: 109, rotate: 8 },
  { x: 84, y: 103, rotate: -5 },
  { x: 58, y: 91, rotate: 12 },
  { x: 77, y: 88, rotate: -10 },
];

export default function CookieJar() {
  const [remaining, setRemaining] = useState(cookies.length);
  const [isOpen, setIsOpen] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current !== null) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  function takeCookie() {
    setIsOpen(true);
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => setIsOpen(false), 420);
    setRemaining((count) => (count === 0 ? cookies.length : count - 1));
  }

  return (
    <div className="footer__cookie">
      <p className="footer__cookie-label">
        {remaining === 0 ? "Click to refill" : "Take a cookie"}
      </p>
      <button
        className={`cookie-jar${isOpen ? " is-open" : ""}`}
        type="button"
        onClick={takeCookie}
        aria-label={
          remaining === 0
            ? "Refill the cookie jar."
            : `Take a cookie. ${remaining} left.`
        }
      >
        <svg aria-hidden="true" viewBox="0 0 132 154" role="presentation">
          <ellipse className="cookie-jar__shadow" cx="66" cy="143" rx="31" ry="5" />
          <path className="cookie-jar__glass" d="M47 36h38c1 9 5 14 12 22 4 5 6 11 6 18v48c0 8-5 13-13 13H42c-8 0-13-5-13-13V76c0-7 2-13 6-18 7-8 11-13 12-22Z" />
          {cookies.slice(0, remaining).map((cookie, index) => (
            <g
              className="cookie-jar__cookie"
              key={index}
              transform={`translate(${cookie.x} ${cookie.y}) rotate(${cookie.rotate})`}
            >
              <circle r="11" />
              <circle className="cookie-jar__chip" cx="-4" cy="-3" r="1.2" />
              <circle className="cookie-jar__chip" cx="4" cy="-4" r="1.1" />
              <circle className="cookie-jar__chip" cx="2" cy="3" r="1.4" />
              <circle className="cookie-jar__chip" cx="-5" cy="5" r="1" />
            </g>
          ))}
          <path className="cookie-jar__outline" d="M47 36h38c1 9 5 14 12 22 4 5 6 11 6 18v48c0 8-5 13-13 13H42c-8 0-13-5-13-13V76c0-7 2-13 6-18 7-8 11-13 12-22Z" />
          <g className="cookie-jar__lid-group">
            <rect className="cookie-jar__lid" x="38" y="25" width="56" height="13" rx="4" />
            <rect className="cookie-jar__lid" x="54" y="18" width="24" height="8" rx="3" />
            <path className="cookie-jar__lid-line" d="M42 31h48" />
          </g>
        </svg>
      </button>
      <span className="sr-only" aria-live="polite">
        {remaining === 0
          ? "The cookie jar is empty. Click to refill."
          : `${remaining} cookies left.`}
      </span>
    </div>
  );
}
