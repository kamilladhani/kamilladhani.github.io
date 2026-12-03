import { useMemo, useRef, useState } from "react";
import { RULES, type Point } from "~/vendor/whereland-engine";
import { answer, newFindRound, type DemoData, type FindRound } from "./findRound";
import "./findCountry.css";

const DATA_URL = "/demos/whereland-europe.json";
const FEEDBACK_MS = 1100;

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
  highlight: Record<string, "right" | "wrong">;
  onTap?: (p: Point, markerRadius: number) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const paths = useMemo(
    () => Object.entries(data.shapes).map(([id, rings]) => ({ id, d: pathOf(rings), inert: id.startsWith("~") })),
    [data],
  );
  const markers = useMemo(() => data.countries.countries.filter((c) => c.marker), [data]);
  const [, , vw] = data.viewBox;

  const handle = (e: React.PointerEvent<SVGSVGElement>) => {
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm || !onTap) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const framePerPx = vw / el.getBoundingClientRect().width;
    onTap([pt.x, pt.y], RULES.markerTapRadiusPx * framePerPx);
  };

  return (
    <svg
      ref={svg}
      className="fc-map"
      viewBox={data.viewBox.join(" ")}
      onPointerDown={onTap ? handle : undefined}
      role="img"
      aria-label="Map of Europe"
    >
      {paths.map((p) => (
        <path key={p.id} data-id={p.id} d={p.d} className={p.inert ? "fc-inert" : `fc-land ${highlight[p.id] ? `fc-${highlight[p.id]}` : ""}`} />
      ))}
      {markers.map((c) => (
        <circle key={c.id} data-id={c.id} cx={c.point[0]} cy={c.point[1]} r={vw / 220} className={`fc-marker ${highlight[c.id] ? `fc-${highlight[c.id]}` : ""}`} />
      ))}
    </svg>
  );
}

export default function FindCountry() {
  const [data, setData] = useState<DemoData | null>(null);
  const [round, setRound] = useState<FindRound | null>(null);
  const [feedback, setFeedback] = useState<Record<string, "right" | "wrong"> | null>(null);
  const [error, setError] = useState(false);

  const start = async () => {
    try {
      const d = data ?? ((await (await fetch(DATA_URL)).json()) as DemoData);
      setData(d);
      setRound(newFindRound(d, (Date.now() ^ Math.floor(Math.random() * 2 ** 31)) >>> 0));
      setFeedback(null);
    } catch {
      setError(true);
    }
  };

  const nameOf = (id: string) => data?.countries.countries.find((c) => c.id === id)?.name ?? id;

  const onTap = (p: Point, markerRadius: number) => {
    if (!round || round.over || feedback) return;
    const next = answer(round, p, markerRadius);
    const last = next.answers[next.answers.length - 1]!;
    const marks: Record<string, "right" | "wrong"> = { [last.target]: "right" };
    if (!last.correct && last.hit.kind === "country") marks[last.hit.id] = "wrong";
    setFeedback(marks);
    setTimeout(() => {
      setFeedback(null);
      setRound(next);
    }, FEEDBACK_MS);
    setRound({ ...round, answers: next.answers });
  };

  if (error) return <p className="fc fc-note">The map couldn't load. Try again later.</p>;

  if (!data || !round) {
    return (
      <div className="fc">
        <p className="fc-intro">Find five European countries on the map. Same rules engine and map data as the app.</p>
        <button type="button" className="fc-start" onClick={start}>
          Try it
        </button>
      </div>
    );
  }

  const score = round.answers.filter((a) => a.correct).length;
  const current = round.targets[round.index];
  const last = round.answers[round.answers.length - 1];

  return (
    <div className="fc">
      {round.over ? (
        <div className="fc-hud">
          <span>
            You found <b>{score}/5</b>
          </span>
          <button type="button" className="fc-start" onClick={start}>
            Play again
          </button>
        </div>
      ) : (
        <div className="fc-hud" aria-live="polite">
          <span>
            {feedback && last
              ? last.correct
                ? `✓ ${nameOf(last.target)}`
                : `✗ That was ${last.hit.kind === "country" ? nameOf(last.hit.id) : "not a country"}`
              : <>Find <b>{current ? nameOf(current) : ""}</b></>}
          </span>
          <span className="fc-progress">{Math.min(round.index + 1, 5)}/5</span>
        </div>
      )}
      <MapSvg data={data} highlight={feedback ?? {}} onTap={round.over ? undefined : onTap} />
      <p className="fc-credit">Country shapes: Natural Earth (public domain). Country data: mledoze/countries (ODbL 1.0).</p>
    </div>
  );
}
