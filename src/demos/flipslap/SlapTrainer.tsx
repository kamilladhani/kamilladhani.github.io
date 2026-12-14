import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cardName, type Card } from "~/vendor/flipslap-engine";
import { FLIP_MS, ROUND_MS, SLAP_RULES, flip, newPracticeRound, newRound, resultText, slap, stop } from "./slapRound";
import "./slapTrainer.css";

interface Props {
  mode: "timed" | "practice";
  playUrl: string;
  onExit: () => void;
}

const SUIT = { S: "♠", H: "♥", D: "♦", C: "♣" };

function CardFace({ card }: { card: Card }) {
  if (card.kind === "joker") return <div className="st-card">🃏</div>;
  const red = card.suit === "H" || card.suit === "D";
  return (
    <div className={`st-card${red ? " st-red" : ""}`}>
      <span>{card.rank}</span>
      <span className="st-suit">{SUIT[card.suit]}</span>
    </div>
  );
}

function startRound(mode: Props["mode"]) {
  const seed = Math.floor(Math.random() * 2 ** 32);
  return mode === "practice" ? newPracticeRound(seed) : flip(newRound(seed));
}

export default function SlapTrainer({ mode, playUrl, onExit }: Props) {
  const practice = mode === "practice";
  const [round, setRound] = useState(() => startRound(mode));
  const [reviewCards, setReviewCards] = useState<Card[]>([]);
  const [timeLeft, setTimeLeft] = useState(ROUND_MS);
  const [resultHeight, setResultHeight] = useState<number>();
  const panel = useRef<HTMLDivElement>(null);
  const slapButton = useRef<HTMLButtonElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const focusReplay = useRef(false);
  const pileId = useId();
  const scoreId = useId();

  const finish = useCallback((automatic: boolean) => {
    const active = document.activeElement;
    const rect = active?.getBoundingClientRect();
    // Body focus can mean a tap on the other game. Only restore focus on timeout
    // when the visitor is still using a visible control in this trainer.
    focusReplay.current = !automatic || Boolean(
      document.hasFocus() && panel.current?.contains(active) && rect && rect.bottom > 0 && rect.top < window.innerHeight,
    );
    // The game below must stay under the visitor’s pointer as the timer expires.
    setResultHeight(panel.current?.getBoundingClientRect().height);
    setRound(stop);
  }, []);

  useLayoutEffect(() => {
    if (round.over) {
      if (focusReplay.current) replay.current?.focus({ preventScroll: true });
      return;
    }
    if (document.activeElement !== document.body && !panel.current?.contains(document.activeElement)) return;
    slapButton.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
  }, [round.over]);

  useEffect(() => {
    if (round.over || practice) return;
    const deadline = performance.now() + ROUND_MS;
    const flipper = setInterval(() => setRound(flip), FLIP_MS);
    const ticker = setInterval(() => {
      const left = Math.max(0, deadline - performance.now());
      setTimeLeft(left);
      if (left === 0) finish(true);
    }, 250);
    return () => {
      clearInterval(flipper);
      clearInterval(ticker);
    };
  }, [round.over, practice, finish]);

  function restart() {
    setResultHeight(undefined);
    setTimeLeft(ROUND_MS);
    setRound(startRound(mode));
  }

  const result = round.lastResult;
  // Scoring clears a won pile. Keep its pattern visible until the next practice card.
  const reviewing = practice && result?.kind === "hit";
  const top = reviewing ? reviewCards : round.pile.slice(-3);
  const answered = practice && (result?.kind === "hit" || result?.kind === "bad");

  return (
    <div
      ref={panel}
      className="st"
      style={{ minHeight: resultHeight }}
      onKeyDownCapture={(event) => {
        if (event.repeat && (event.key === " " || event.key === "Enter")) event.preventDefault();
      }}
    >
      {round.over ? (
        <div className="st-summary">
          <div id={scoreId} role="status">You scored <b>{round.score}</b></div>
          <div className="btn-row">
            <button ref={replay} aria-describedby={scoreId} type="button" className="btn btn-start" onClick={restart}>
              Play again
            </button>
            <button type="button" className="btn" onClick={onExit}>Back</button>
          </div>
          <a className="btn btn-link" href={playUrl}>
            Play the real game <span aria-hidden="true">↗</span>
          </a>
        </div>
      ) : (
        <>
          <div className="st-hud">
            <span>Score {round.score}</span>
            <span className="st-hud-right">
              {practice ? "Practice" : `${Math.ceil(timeLeft / 1000)}s`}
              <button type="button" className="st-stop" onClick={() => finish(false)}>Stop</button>
            </span>
          </div>
          <div className="st-pile" aria-hidden="true">
            {top.map((card) => <CardFace key={card.id} card={card} />)}
          </div>
          <span className="visually-hidden" id={pileId} aria-live={practice ? "polite" : "off"} aria-atomic="true">
            {top.map(cardName).join(", ")}
          </span>
          <p className={`st-result st-${result?.kind ?? "none"}`} role="status">
            {resultText(result)}
          </p>
          <div className="st-actions">
            <button
              ref={slapButton}
              type="button"
              className="st-slap"
              aria-describedby={practice ? pileId : undefined}
              aria-disabled={answered}
              onClick={(event) => {
                // Native click waits for release and cancels scrolling gestures.
                if (answered || event.button !== 0) return;
                if (practice) setReviewCards(top);
                setRound(slap);
              }}
            >
              SLAP{reviewing && <span aria-hidden="true"> ✓</span>}
            </button>
            {practice && (
              <button type="button" className="btn btn-primary" onClick={() => round.deck.length ? setRound(flip) : finish(false)}>
                {round.deck.length ? "Next card" : "Finish"}
              </button>
            )}
          </div>
          <ul className="st-rules" aria-label="Slap when you see">
            {SLAP_RULES.map((r) => (
              <li key={r.pattern}><b>{r.label}</b> {r.example}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
