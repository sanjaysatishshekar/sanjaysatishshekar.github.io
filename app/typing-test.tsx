"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

const passage =
  "Great software is built with curiosity, care, and a willingness to keep learning. The best solutions make complicated things feel simple.";

const passageWordCount = passage.trim().split(/\s+/).length;

const keyboardRows = [
  ["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "del"],
  ["~", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "+", "←"],
  ["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
  ["caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "return"],
  ["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift"],
  ["ctrl", "option", "⌘", "space", "⌘", "fn", "ctrl"],
];

const shiftedSymbolKeys: Record<string, string> = {
  "!": "1",
  "@": "2",
  "#": "3",
  $: "4",
  "%": "5",
  "^": "6",
  "&": "7",
  "*": "8",
  "(": "9",
  ")": "0",
  "_": "-",
  "`": "~",
  "{": "[",
  "}": "]",
  "|": "\\",
  ":": ";",
  '"': "'",
  "<": ",",
  ">": ".",
  "?": "/",
};

function getPressedTokens(event: KeyboardEvent): string[] {
  const { key, code } = event;

  if (key === " ") return ["space"];
  if (key === "Escape") return ["esc"];
  if (key === "Enter") return ["return"];
  if (key === "Backspace") return ["←"];
  if (key === "Delete") return ["del"];
  if (key === "CapsLock") return ["caps"];
  if (key === "Tab") return ["tab"];
  if (key === "Shift") return [code === "ShiftRight" ? "shift-r" : "shift-l"];
  if (key === "Control") return [code === "ControlRight" ? "ctrl-r" : "ctrl-l"];
  if (key === "Alt") return ["option"];
  if (key === "Meta") return [code === "MetaRight" ? "cmd-r" : "cmd-l"];
  if (/^[a-z]$/i.test(key)) return [key.toUpperCase()];
  if (shiftedSymbolKeys[key]) return [shiftedSymbolKeys[key]];

  return [key];
}

function getKeyToken(key: string, row: string[], keyIndex: number): string {
  const base = key === "⌘" ? "cmd" : key;

  if (row.filter((rowKey) => rowKey === key).length > 1) {
    const occurrence = row.slice(0, keyIndex + 1).filter((rowKey) => rowKey === key).length;
    return `${base}-${occurrence === 1 ? "l" : "r"}`;
  }

  return base;
}

type KeystrokeEvent = { at: number; correct: boolean };

type SecondSample = {
  second: number;
  wpm: number;
  raw: number;
  burst: number;
  errors: number;
};

function buildSecondSamples(
  events: KeystrokeEvent[],
  totalElapsed: number
): SecondSample[] {
  if (events.length === 0 || totalElapsed <= 0) return [];

  const bucketCount = Math.max(1, Math.ceil(totalElapsed));
  const samples: SecondSample[] = [];

  for (let bucket = 1; bucket <= bucketCount; bucket += 1) {
    const isLastBucket = bucket === bucketCount;
    const cutoff = isLastBucket ? totalElapsed : bucket;
    const minutes = cutoff / 60;
    const upToCutoff = events.filter((event) => event.at <= cutoff);
    const correctSoFar = upToCutoff.filter((event) => event.correct).length;
    const bucketEvents = events.filter(
      (event) => event.at > bucket - 1 && event.at <= cutoff
    );
    const bucketDuration = cutoff - (bucket - 1);

    samples.push({
      second: bucket,
      wpm: Math.round(correctSoFar / 5 / minutes),
      raw: Math.round(upToCutoff.length / 5 / minutes),
      burst:
        bucketDuration > 0
          ? Math.round(bucketEvents.length / 5 / (bucketDuration / 60))
          : 0,
      errors: bucketEvents.filter((event) => !event.correct).length,
    });
  }

  return samples;
}

function calculateConsistency(samples: SecondSample[]): number {
  if (samples.length < 2) return 100;

  const burstValues = samples.map((sample) => sample.burst);
  const mean =
    burstValues.reduce((sum, value) => sum + value, 0) / burstValues.length;

  if (mean === 0) return 100;

  const variance =
    burstValues.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    burstValues.length;
  const coefficientOfVariation = Math.sqrt(variance) / mean;

  return Math.max(0, Math.min(100, Math.round((1 - coefficientOfVariation) * 100)));
}

function ResultsChart({ samples }: { samples: SecondSample[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 720;
  const height = 220;
  const left = 38;
  const right = width - 34;
  const top = 12;
  const bottom = height - 28;
  const plotWidth = right - left;
  const plotHeight = bottom - top;

  const domainMax = Math.max(
    20,
    ...samples.flatMap((sample) => [sample.wpm, sample.raw, sample.burst])
  );
  const domain = Math.ceil(domainMax / 10) * 10;
  const maxErrors = Math.max(1, ...samples.map((sample) => sample.errors));

  const xFor = (index: number) =>
    samples.length === 1
      ? left + plotWidth / 2
      : left + (index * plotWidth) / (samples.length - 1);
  const yFor = (value: number) => bottom - (value / domain) * plotHeight;
  const errorYFor = (errors: number) =>
    bottom - (errors / maxErrors) * plotHeight;
  const toPoints = (getValue: (sample: SecondSample) => number) =>
    samples.map((sample, index) => `${xFor(index)},${yFor(getValue(sample))}`).join(" ");

  const tickValues = [0, 0.25, 0.5, 0.75, 1].map((fraction) =>
    Math.round(domain * fraction)
  );
  const errorTickValues = Array.from(new Set([0, maxErrors]));
  if (maxErrors > 1) errorTickValues.splice(1, 0, Math.ceil(maxErrors / 2));
  const labelStep = Math.max(1, Math.ceil(samples.length / 15));
  const columnWidth = samples.length > 1 ? plotWidth / (samples.length - 1) : plotWidth;

  const hoveredSample = hoveredIndex !== null ? samples[hoveredIndex] : null;
  const hoveredX = hoveredIndex !== null ? xFor(hoveredIndex) : 0;
  const hoveredY = hoveredSample ? yFor(hoveredSample.wpm) : 0;
  const tooltipX = hoveredX > width - 190 ? hoveredX - 138 : hoveredX + 12;
  const tooltipY = Math.min(Math.max(4, hoveredY - 72), height - 96);

  return (
    <svg
      className="typing-test__chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Words per minute over time"
      style={{ color: "var(--text)" }}
    >
      {tickValues.map((tick) => (
        <g key={tick}>
          <line
            x1={left}
            x2={right}
            y1={yFor(tick)}
            y2={yFor(tick)}
            style={{ stroke: "var(--line)" }}
            strokeWidth="1"
          />
          <text x={left - 8} y={yFor(tick) + 3} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.55">
            {tick}
          </text>
        </g>
      ))}
      {errorTickValues.map((tick) => (
        <text key={tick} x={right + 8} y={errorYFor(tick) + 3} fontSize="10" fill="currentColor" opacity="0.55">
          {tick}
        </text>
      ))}
      <polyline points={toPoints((sample) => sample.burst)} fill="none" stroke="#8f9791" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={toPoints((sample) => sample.raw)} fill="none" style={{ stroke: "var(--muted)" }} strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={toPoints((sample) => sample.wpm)} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {samples.map((sample, index) => (
        <g key={sample.second}>
          <circle cx={xFor(index)} cy={yFor(sample.burst)} r="2.2" fill="#8f9791" />
          <circle cx={xFor(index)} cy={yFor(sample.raw)} r="2.2" style={{ fill: "var(--muted)" }} />
          <circle cx={xFor(index)} cy={yFor(sample.wpm)} r="2.2" style={{ fill: "var(--accent)" }} />
          {sample.errors > 0 && (
            <g stroke="#e05d5d" strokeWidth="2" strokeLinecap="round">
              <line x1={xFor(index) - 4} y1={errorYFor(sample.errors) - 4} x2={xFor(index) + 4} y2={errorYFor(sample.errors) + 4} />
              <line x1={xFor(index) - 4} y1={errorYFor(sample.errors) + 4} x2={xFor(index) + 4} y2={errorYFor(sample.errors) - 4} />
            </g>
          )}
          {index % labelStep === 0 && (
            <text x={xFor(index)} y={bottom + 16} textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.55">
              {sample.second}
            </text>
          )}
        </g>
      ))}
      {samples.map((sample, index) => (
        <rect
          key={`hit-${sample.second}`}
          x={xFor(index) - columnWidth / 2}
          y={top}
          width={columnWidth}
          height={plotHeight}
          fill="transparent"
          onMouseEnter={() => setHoveredIndex(index)}
          onMouseLeave={() => setHoveredIndex(null)}
          onClick={() => setHoveredIndex(index)}
        />
      ))}
      {hoveredSample && (
        <g pointerEvents="none">
          <circle cx={hoveredX} cy={hoveredY} r="4" style={{ fill: "var(--accent)", stroke: "var(--surface)" }} strokeWidth="1.5" />
          <rect x={tooltipX} y={tooltipY} width="126" height="92" rx="6" style={{ fill: "var(--surface)", stroke: "var(--line)" }} />
          <text x={tooltipX + 10} y={tooltipY + 18} fontSize="12" fontWeight="700" fill="currentColor">
            {hoveredSample.second}
          </text>
          <rect x={tooltipX + 10} y={tooltipY + 28} width="9" height="9" fill="#e05d5d" />
          <text x={tooltipX + 24} y={tooltipY + 36} fontSize="11" fill="currentColor">
            {`errors: ${hoveredSample.errors}`}
          </text>
          <rect x={tooltipX + 10} y={tooltipY + 44} width="9" height="9" style={{ fill: "var(--accent)" }} />
          <text x={tooltipX + 24} y={tooltipY + 52} fontSize="11" fill="currentColor">
            {`wpm: ${hoveredSample.wpm}`}
          </text>
          <rect x={tooltipX + 10} y={tooltipY + 60} width="9" height="9" style={{ fill: "var(--muted)" }} />
          <text x={tooltipX + 24} y={tooltipY + 68} fontSize="11" fill="currentColor">
            {`raw: ${hoveredSample.raw}`}
          </text>
          <rect x={tooltipX + 10} y={tooltipY + 76} width="9" height="9" fill="#8f9791" />
          <text x={tooltipX + 24} y={tooltipY + 84} fontSize="11" fill="currentColor">
            {`burst: ${hoveredSample.burst}`}
          </text>
        </g>
      )}
    </svg>
  );
}

type TypingTestResultsProps = {
  samples: SecondSample[];
  wpm: number;
  raw: number;
  accuracy: number;
  correctCount: number;
  incorrectCount: number;
  consistency: number;
  elapsed: number;
};

function TypingTestResults({
  samples,
  wpm,
  raw,
  accuracy,
  correctCount,
  incorrectCount,
  consistency,
  elapsed,
}: TypingTestResultsProps) {
  return (
    <>
      <div className="typing-test__results">
        <div className="typing-test__results-summary">
          <div>
            <span>wpm</span>
            <strong>{wpm}</strong>
          </div>
          <div>
            <span>acc</span>
            <strong>{accuracy}%</strong>
          </div>
        </div>
        <div className="typing-test__results-chartwrap">
          <ResultsChart samples={samples} />
          <div className="typing-test__chart-legend" aria-hidden="true">
            <span>
              <svg width="16" height="6"><line x1="0" y1="3" x2="16" y2="3" style={{ stroke: "var(--accent)" }} strokeWidth="2.5" /></svg>
              wpm
            </span>
            <span>
              <svg width="16" height="6"><line x1="0" y1="3" x2="16" y2="3" style={{ stroke: "var(--muted)" }} strokeWidth="2" strokeDasharray="4 3" /></svg>
              raw
            </span>
            <span>
              <svg width="16" height="6"><line x1="0" y1="3" x2="16" y2="3" stroke="#8f9791" strokeWidth="2" /></svg>
              burst
            </span>
            <span>
              <span className="typing-test__legend-error">×</span> errors
            </span>
          </div>
        </div>
      </div>
      <div className="typing-test__results-stats">
        <div className="typing-test__results-stat">
          <span>test type</span>
          <strong className="typing-test__results-stat--small">words {passageWordCount}</strong>
        </div>
        <div className="typing-test__results-stat">
          <span>raw</span>
          <strong>{raw}</strong>
        </div>
        <div className="typing-test__results-stat">
          <span>characters</span>
          <strong>{`${correctCount}/${incorrectCount}/0/0`}</strong>
        </div>
        <div className="typing-test__results-stat">
          <span>consistency</span>
          <strong>{consistency}%</strong>
        </div>
        <div className="typing-test__results-stat">
          <span>time</span>
          <strong>{`${elapsed.toFixed(1)}s`}</strong>
        </div>
      </div>
    </>
  );
}

type TypingTestProps = { onClose: () => void };

function TypingTestDialog({ onClose }: TypingTestProps) {
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const [keystrokeStats, setKeystrokeStats] = useState({ correct: 0, incorrect: 0 });
  const [pressedKeys, setPressedKeys] = useState<ReadonlySet<string>>(new Set());
  const [capsLocked, setCapsLocked] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const keystrokeEventsRef = useRef<KeystrokeEvent[]>([]);
  const correctCount = typed
    .split("")
    .filter((character, index) => character === passage[index]).length;
  const totalKeystrokes = keystrokeStats.correct + keystrokeStats.incorrect;
  const accuracy = totalKeystrokes
    ? Math.round((keystrokeStats.correct / totalKeystrokes) * 100)
    : 100;
  const wpm = elapsed > 0 ? Math.round(correctCount / 5 / (elapsed / 60)) : 0;
  const rawWpm =
    elapsed > 0 ? Math.round(totalKeystrokes / 5 / (elapsed / 60)) : 0;
  const incorrectFinalCount = typed.length - correctCount;
  const secondSamples = useMemo(
    () => (finished ? buildSecondSamples(keystrokeEventsRef.current, elapsed) : []),
    [finished, elapsed]
  );
  const consistency = calculateConsistency(secondSamples);

  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    const syncCapsLock = (event: KeyboardEvent) => {
      if (typeof event.getModifierState === "function") {
        setCapsLocked(event.getModifierState("CapsLock"));
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      syncCapsLock(event);
      const tokens = getPressedTokens(event);
      if (tokens.length === 0) return;
      setPressedKeys((previous) => {
        const next = new Set(previous);
        tokens.forEach((token) => next.add(token));
        return next;
      });
    };

    const onKeyUp = (event: KeyboardEvent) => {
      syncCapsLock(event);
      const tokens = getPressedTokens(event);
      if (tokens.length === 0) return;
      setPressedKeys((previous) => {
        const next = new Set(previous);
        tokens.forEach((token) => next.delete(token));
        return next;
      });
    };

    const onBlur = () => setPressedKeys(new Set());

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useEffect(() => {
    if (startedAt === null || finished) return;
    const timer = window.setInterval(() => {
      setElapsed((Date.now() - startedAt) / 1000);
    }, 100);
    return () => window.clearInterval(timer);
  }, [startedAt, finished]);

  function updateTyped(value: string) {
    if (finished) return;

    const next = value.slice(0, passage.length);

    if (next.length > typed.length) {
      const addedCharacters = next.slice(typed.length);
      let correctAdded = 0;
      let incorrectAdded = 0;

      const now = Date.now();
      const startTime = startedAt ?? now;

      for (let index = 0; index < addedCharacters.length; index += 1) {
        const correct =
          addedCharacters[index] === passage[typed.length + index];

        if (correct) {
          correctAdded += 1;
        } else {
          incorrectAdded += 1;
        }

        keystrokeEventsRef.current.push({
          at: (now - startTime) / 1000,
          correct,
        });
      }

      setKeystrokeStats((previous) => ({
        correct: previous.correct + correctAdded,
        incorrect: previous.incorrect + incorrectAdded,
      }));
    }

    if (startedAt === null && next.length > 0) setStartedAt(Date.now());
    setTyped(next);

    if (next.length === passage.length) {
      setFinished(true);
      setElapsed((Date.now() - (startedAt ?? Date.now())) / 1000);
    }
  }

  function restart() {
    setTyped("");
    setStartedAt(null);
    setElapsed(0);
    setFinished(false);
    setKeystrokeStats({ correct: 0, incorrect: 0 });
    keystrokeEventsRef.current = [];
    inputRef.current?.focus();
  }

  return (
    <div className="typing-test__backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="typing-test__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="typing-test-title"
      >
        <header className="typing-test__header">
          <h2 id="typing-test-title"><span aria-hidden="true">⌨</span> Typing Test</h2>
          <button className="typing-test__close" type="button" onClick={onClose} aria-label="Close typing test">×</button>
        </header>

        <div className="typing-test__stats" aria-live="polite">
          <div><span>Characters</span><strong>{passage.length}</strong></div>
          <div><span>WPM</span><strong className="typing-test__wpm">{wpm}</strong></div>
          <div><span>Accuracy</span><strong>{accuracy}%</strong></div>
          <div><span>Time</span><strong>{elapsed.toFixed(1)}s</strong></div>
        </div>

        {finished && secondSamples.length > 0 ? (
          <TypingTestResults
            samples={secondSamples}
            wpm={wpm}
            raw={rawWpm}
            accuracy={accuracy}
            correctCount={correctCount}
            incorrectCount={incorrectFinalCount}
            consistency={consistency}
            elapsed={elapsed}
          />
        ) : (
          <>
        <div className="typing-test__typing-area" onClick={() => inputRef.current?.focus()}>
          <p className="typing-test__passage" id="typing-test-passage" aria-hidden="true">
            {passage.split("").map((character, index) => {
              let state = "";
              if (index < typed.length) state = typed[index] === character ? "is-correct" : "is-incorrect";
              else if (index === typed.length) state = "is-current";
              return <span className={state} key={index}>{character}</span>;
            })}
          </p>
          <span
            className={`typing-test__hint${typed ? " is-hidden" : ""}`}
            aria-hidden={typed.length > 0}
          >
            Click here and start typing
          </span>
          <textarea
            ref={inputRef}
            className="typing-test__capture"
            value={typed}
            readOnly={finished}
            onChange={(event) => updateTyped(event.target.value)}
            onPaste={(event) => event.preventDefault()}
            aria-label="Type the displayed passage"
            aria-describedby="typing-test-passage"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            rows={3}
          />
        </div>

        <div className="typing-test__keyboard" aria-hidden="true">
          {keyboardRows.map((row, rowIndex) => (
            <div className="typing-test__key-row" key={rowIndex}>
              {row.map((key, keyIndex) => {
                const token = getKeyToken(key, row, keyIndex);
                const isPressed =
                  pressedKeys.has(token) || (token === "caps" && capsLocked);

                return (
                  <span
                    className={`typing-test__key${key === "space" ? " typing-test__key--space" : ""}${key === "esc" ? " typing-test__key--esc" : ""}${key === "return" ? " typing-test__key--return" : ""}${isPressed ? " is-pressed" : ""}`}
                    key={`${key}-${keyIndex}`}
                  >{key === "space" ? "" : key}</span>
                );
              })}
            </div>
          ))}
        </div>
          </>
        )}

        <div className="typing-test__footer">
          <button className="typing-test__restart" type="button" onClick={restart}>Restart</button>
          <p>{finished ? `Finished! ${wpm} WPM at ${accuracy}% accuracy.` : "Press Esc to close the test."}</p>
        </div>
      </section>
    </div>
  );
}

export default function TypingTest() {
  const [isOpen, setIsOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);

  function closeTest() {
    setIsOpen(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  }

  return (
    <section className="section typing-test" id="play">
      <div className="section__title">
        <span>04</span>
        <h2>Play</h2>
      </div>
      <div className="section__content">
        <p>A quick little typing challenge. See how fast you can go.</p>
        <button className="button button--primary" type="button" ref={launcherRef} onClick={() => setIsOpen(true)}>
          Try the typing test <span className="button__arrow" aria-hidden="true">↗</span>
        </button>
      </div>
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(<TypingTestDialog onClose={closeTest} />, document.body)}
    </section>
  );
}
