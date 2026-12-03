import { useCallback, useEffect, useRef, useState } from "react";
import type { Card, SlapPattern } from "~/vendor/flipslap-engine";
import { FLIP_MS, ROUND_MS, SLAP_RULES, flip, newRound, slap, stop, type RoundState } from "./slapRound";
import "./slapTrainer.css";

const PLAY_URL = "https://flipslap-web.litara-app.workers.dev/";

const PATTERN_LABEL: Record<SlapPattern, string> = {
  joker: "Joker",
  double: "Double",
  sandwich: "Sandwich",
  marriage: "Marriage",
  tens: "Tens",
  run: "Run",
  topBottom: "Top & Bottom",
  divorce: "Divorce",
  sandwichTen: "Sandwich 10",
};

const SUIT: Record<string, { glyph: string; red: boolean }> = {
  S: { glyph: "♠", red: false },
  H: { glyph: "♥", red: true },
  D: { glyph: "♦", red: true },
  C: { glyph: "♣", red: false },
};

function CardFace({ card }: { card: Card }) {
  if (card.kind === "joker") return <div className="st-card">🃏</div>;
  const suit = SUIT[card.suit]!;
  return (
    <div className={`st-card${suit.red ? " st-red" : ""}`} aria-label={`${card.rank} of ${card.suit}`}>
      <span>{card.rank}</span>
      <span className="st-suit">{suit.glyph}</span>
    </div>
  );
}

function Rules() {
  return (
    <ul className="st-rules" aria-label="Slap when you see">
      {SLAP_RULES.map((r) => (
        <li key={r.pattern}>
          <b>{r.label}</b> {r.example}
        </li>
      ))}
    </ul>
  );
}

function resultText(r: RoundState["lastResult"]): string {
  if (!r) return "";
  if (r.kind === "hit") return `${PATTERN_LABEL[r.pattern]}! +1`;
  if (r.kind === "miss") return "Missed one";
  return "No slap there −1";
}

export default function SlapTrainer() {
  const [round, setRound] = useState<RoundState | null>(null);
  const [timeLeft, setTimeLeft] = useState(ROUND_MS);
  const slapButton = useRef<HTMLButtonElement>(null);
  const playing = round !== null && !round.over;

  const start = () => {
    setRound(newRound((Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0));
    setTimeLeft(ROUND_MS);
  };

  useEffect(() => {
    if (!playing) return;
    slapButton.current?.focus();
    const startedAt = Date.now();
    const flipper = setInterval(() => setRound((r) => (r ? flip(r) : r)), FLIP_MS);
    const ticker = setInterval(() => {
      const left = Math.max(0, ROUND_MS - (Date.now() - startedAt));
      setTimeLeft(left);
      if (left === 0) setRound((r) => (r ? { ...r, over: true } : r));
    }, 250);
    return () => {
      clearInterval(flipper);
      clearInterval(ticker);
    };
  }, [playing]);

  const doSlap = useCallback(() => setRound((r) => (r ? slap(r) : r)), []);

  if (round === null) {
    return (
      <div className="demo-panel">
        <p>Try it here: spot the slaps in a 30-second round.</p>
        <button type="button" className="btn btn-sm" onClick={start}>
          Start a round
        </button>
      </div>
    );
  }

  if (round.over) {
    return (
      <div className="demo-panel">
        <p>
          You scored <b>{round.score}</b>
        </p>
        <div className="btn-row">
          <button type="button" className="btn btn-sm btn-primary" onClick={start}>
            Play again
          </button>
          <a className="btn btn-sm" href={PLAY_URL} rel="noopener">
            Play the real game <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    );
  }

  const top = round.pile.slice(-3);
  const result = round.lastResult;
  return (
    <div className="st">
      <div className="st-hud">
        <span>Score {round.score}</span>
        <span className="st-hud-right">
          {Math.ceil(timeLeft / 1000)}s
          <button type="button" className="st-stop" onClick={() => setRound((r) => (r ? stop(r) : r))}>
            Stop
          </button>
        </span>
      </div>
      <div className="st-pile" aria-live="off">
        {top.map((card) => (
          <CardFace key={card.id} card={card} />
        ))}
      </div>
      <p className={`st-result st-${result?.kind ?? "none"}`} aria-live="polite">
        {resultText(result)}
      </p>
      <button
        ref={slapButton}
        type="button"
        className="st-slap"
        onPointerDown={(e) => {
          e.preventDefault();
          doSlap();
        }}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            doSlap();
          }
        }}
      >
        SLAP
      </button>
      <Rules />
    </div>
  );
}
