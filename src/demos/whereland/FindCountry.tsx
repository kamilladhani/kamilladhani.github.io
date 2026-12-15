import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { RULES, type Point, type TapHit } from "~/vendor/whereland-engine";
import { answer, givesAwayName, isTapGesture, markerDotRadius, newFindRound, recordAnswer, type DemoData, type FindMode, type FindRound } from "./findRound";
import "./findCountry.css";

const DATA_URL = "/demos/whereland-europe.json";
/** Maximum screen pixels of forgiveness around a tiny country's outline. */
const OUTLINE_TOLERANCE_PX = 8;

const pathOf = (rings: number[][]) =>
  rings
    .map((r) => {
      let d = `M${r[0]} ${r[1]}`;
      for (let i = 2; i < r.length; i += 2) d += `L${r[i]} ${r[i + 1]}`;
      return `${d}Z`;
    })
    .join("");

function MapSvg({
  data,
  highlight,
  onTap,
}: {
  data: DemoData;
  highlight: Record<string, "right" | "wrong" | "focus">;
  onTap?: (p: Point, markerRadius: number, outlineTolerance: number) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const down = useRef<{ id: number; x: number; y: number } | null>(null);
  const [framePerPx, setFramePerPx] = useState(1);
  const paths = useMemo(
    () => Object.entries(data.shapes).map(([id, rings]) => ({ id, d: pathOf(rings), inert: id.startsWith("~") })),
    [data],
  );
  const markers = useMemo(() => data.countries.countries.filter((c) => c.marker), [data]);
  const [, , vw] = data.viewBox;

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const measure = () => setFramePerPx(vw / Math.max(1, el.getBoundingClientRect().width));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [vw]);

  // Judge on pointer up, and only for a real tap: a scroll or pinch that starts on the map isn't an answer.
  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    down.current = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  };
  const onUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const start = down.current;
    down.current = null;
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!start || start.id !== e.pointerId || !el || !ctm || !onTap) return;
    if (!isTapGesture([start.x, start.y], [e.clientX, e.clientY])) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const k = vw / el.getBoundingClientRect().width;
    onTap([pt.x, pt.y], RULES.markerTapRadiusPx * k, OUTLINE_TOLERANCE_PX * k);
  };

  return (
    <svg
      ref={svg}
      className="fc-map"
      data-playing={!!onTap}
      viewBox={data.viewBox.join(" ")}
      onPointerDown={onTap ? onDown : undefined}
      onPointerUp={onTap ? onUp : undefined}
      onPointerCancel={() => (down.current = null)}
      role="img"
      aria-label="Map of Europe"
    >
      {paths.map((p) => (
        <path key={p.id} data-id={p.id} d={p.d} className={p.inert ? "fc-inert" : "fc-land"} />
      ))}
      {paths.filter((p) => highlight[p.id]).map((p) => (
        <path key={`outline-${p.id}`} d={p.d} className={`fc-${highlight[p.id]}`} />
      ))}
      {markers.map((c) => (
        <circle key={c.id} data-id={c.id} cx={c.point[0]} cy={c.point[1]} r={markerDotRadius(framePerPx)} className={`fc-marker ${highlight[c.id] ? `fc-${highlight[c.id]}` : ""}`} />
      ))}
    </svg>
  );
}

interface Props { mode: FindMode; onExit: () => void }

function start(data: DemoData, mode: FindMode) {
  return newFindRound(data, Math.floor(Math.random() * 2 ** 32), 5, mode);
}

export default function FindCountry({ mode, onExit }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [data, setData] = useState<DemoData | null>(null);
  const [round, setRound] = useState<FindRound | null>(null);
  const [review, setReview] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const game = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const promptId = useId();
  const capitals = mode === "capitals";
  const tipId = useId();

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(DATA_URL, { signal: controller.signal });
        if (!response.ok) throw new Error("Map unavailable");
        const d: DemoData = await response.json();
        if (controller.signal.aborted) return;
        const first = start(d, mode);
        setData(d);
        setRound(first);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    };
    void load();
    return () => controller.abort();
  }, [attempt, mode]);

  // Keep the player oriented as the active control changes. A delayed download
  // should never pull someone back from another link or demo.
  useLayoutEffect(() => {
    if (document.activeElement !== document.body && !game.current?.contains(document.activeElement)) return;
    action.current?.focus({ preventScroll: true });
    game.current?.scrollIntoView({ block: "nearest" });
  }, [round, review, error]);

  const stop = <button type="button" className="btn btn-sm fc-stop" onClick={onExit}>Stop</button>;

  if (!round || !data) {
    return (
      <div className="fc fc-loading" ref={game}>
        <div role="status" id={promptId}>{error ? "The map couldn't load." : "Loading…"}</div>
        <div className="btn-row">
          {error && (
            <button ref={action} type="button" className="btn btn-sm btn-primary" aria-describedby={promptId}
              onClick={() => { setError(false); setAttempt((n) => n + 1); }}>
              Retry
            </button>
          )}
          {stop}
        </div>
      </div>
    );
  }

  const country = (id: string) => round.taps.countries.byId.get(id)!;
  const describeHit = (hit: TapHit) => {
    if (hit.kind === "country") return country(hit.id).name;
    return hit.kind === "inert" ? "outside the quiz area" : "open water";
  };
  const solution = (id: string) => {
    const c = country(id);
    const detail = !capitals && givesAwayName(c)
      ? `Borders ${c.neighbors.map((n) => country(n).name).join(", ")}`
      : c.capital;
    return `${c.name} · ${detail}`;
  };
  const total = round.targets.length;
  const finished = round.over && !review;
  const score = round.answers.filter((a) => a.correct).length;
  const index = review ? round.index - 1 : round.index;
  const last = round.answers[index];
  const target = finished ? null : country(round.targets[index]!);
  const borderClue = target && !capitals && givesAwayName(target);
  const selected = last?.hit.kind === "country" ? country(last.hit.id) : null;
  const highlight: Record<string, "right" | "wrong" | "focus"> = {};
  if (last) {
    highlight[last.target] = "right";
    if (!last.correct && selected) highlight[selected.id] = "wrong";
  } else if (active) {
    highlight[active] = "focus";
  }

  const submit = (next: FindRound) => {
    setActive(null);
    setRound(next);
    setReview(true);
  };

  return (
    <div className="fc" ref={game}>
      <div className="fc-hud">
        <div role="status" aria-atomic="true" id={promptId}>
          {target ? (
            <>
              <div className="fc-progress">{index + 1}/{total} · {capitals ? "Capitals" : "Europe"}</div>
              {last ? (
                <>
                  {!last.correct && <div className="fc-miss">✗ That was {describeHit(last.hit)}.</div>}
                  <b>✓ {solution(target.id)}</b>
                </>
              ) : (
                <b>{capitals ? `Which country has ${target.capital} as its capital?` : `Find ${target.name}`}</b>
              )}
            </>
          ) : <b>You found {score}/{total}</b>}
        </div>
        {stop}
      </div>
      {!capitals && target && (
        <MapSvg data={data} highlight={highlight} onTap={review ? undefined :
          (point, radius, tolerance) => submit(answer(round, point, radius, tolerance))} />
      )}
      {!target ? (
        <>
          <ul className="fc-summary">
            {round.answers.map((a) => (
              <li key={a.target}>
                <b>{a.correct ? "✓" : "✗"} {solution(a.target)}</b>
                {!a.correct && <span>That was {describeHit(a.hit)}.</span>}
              </li>
            ))}
          </ul>
          <button ref={action} type="button" className="btn btn-start" aria-describedby={promptId}
            onClick={() => setRound(start(data, mode))}>Play again</button>
        </>
      ) : review ? (
        <button ref={action} type="button" className="btn btn-sm btn-primary fc-next" aria-describedby={promptId}
          onClick={() => setReview(false)}>Next</button>
      ) : (
        <>
          {!capitals && (
            <p className="fc-tip" id={tipId}>
              {borderClue
                ? "Tap the map or choose a country it borders."
                : "Tap the map or choose its capital."}
            </p>
          )}
          <div className="fc-choices" role="group" aria-labelledby={promptId}>
            {round.choices[index]!.map((option, i) => (
              <button type="button" key={option.id} ref={i === 0 ? action : undefined}
                className="btn btn-sm" aria-describedby={capitals ? promptId : `${promptId} ${tipId}`}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) setActive(option.location ?? option.id);
                }}
                onBlur={() => setActive(null)}
                onMouseEnter={() => setActive(option.location ?? option.id)}
                onMouseLeave={() => setActive(null)}
                onKeyDown={(e) => {
                  const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 };
                  const step = steps[e.key];
                  if (!step) return;
                  e.preventDefault();
                  const buttons = e.currentTarget.parentElement!.querySelectorAll("button");
                  buttons[(i + step + buttons.length) % buttons.length]?.focus();
                }}
                onClick={() => submit(recordAnswer(round, { kind: "country", id: option.id }))}>
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
      <p className="fc-credit">Country shapes: Natural Earth (public domain). Country data: mledoze/countries (ODbL 1.0).</p>
    </div>
  );
}
