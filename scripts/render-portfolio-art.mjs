// Regenerate the checked-in sharing cards and Europe thumbnail after changing the copy or map.
import { readFileSync } from "node:fs";
import sharp from "sharp";

const svg = (body) => Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#0d0f14"/>
  <g font-family="Helvetica Neue, Arial, sans-serif" fill="#e8eaf0" font-weight="bold">
    <text x="80" y="112" font-size="46" letter-spacing="-2">kamil<tspan fill="#7cf0c4">.</tspan></text>
    ${body}
    <text x="80" y="546" fill="#b0b6c7" font-size="32" font-weight="normal">Kamil Ladhani · full-stack developer</text>
  </g>
</svg>`);

await sharp(svg(`
  <g font-size="88" letter-spacing="-4">
    <text x="76" y="291">I build software that</text>
    <text x="76" y="392" fill="#7cf0c4">brings people together.</text>
  </g>
`)).png().toFile("public/og.png");

const cards = ["7", "K", "7"].map((rank, i) => `
  <g transform="translate(${782 + 118 * i},${i === 1 ? 289 : 327}) rotate(${(i - 1) * 16})">
    <rect x="-84" y="-118" width="168" height="236" fill="#fffaf2" stroke="#ced8d3" stroke-width="3" rx="20"/>
    <text text-anchor="middle" y="2" font-size="86" fill="${i ? "#c8322b" : "#121c26"}">${rank}</text>
    <text text-anchor="middle" y="78" font-size="68" font-family="Apple Symbols, DejaVu Sans, sans-serif" fill="${i ? "#c8322b" : "#121c26"}">${["♠","♦","♥"][i]}</text>
  </g>`).join("");
await sharp(svg(`
  <text x="76" y="288" font-size="116" letter-spacing="-5">Flipslap</text>
  <text x="78" y="389" font-size="74" letter-spacing="-3" fill="#7cf0c4">How it’s built</text>
  ${cards}
`)).png().toFile("public/og-flipslap.png");

const { shapes, viewBox } = JSON.parse(readFileSync("public/demos/whereland-europe.json", "utf8"));
const paths = Object.entries(shapes).filter(([id]) => !id.startsWith("~")).map(([id, rings]) => {
  const d = rings.map(ring => "M" + ring.join(" ") + "Z").join("");
  return `<path d="${d}" fill="${id === "FRA" ? "#7cf0c4" : "#c7e1f2"}" stroke="#102339" stroke-width="4"/>`;
});
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="${viewBox.join(" ")}">${paths.join("")}</svg>`))
  .webp({ quality: 82 }).toFile("public/europe.webp");
