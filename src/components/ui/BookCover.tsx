import Image from "next/image";

const jackets = [
  ["#2344c7", "#92e6ff", "#ffffff"],
  ["#ff654c", "#7a1f36", "#30151c"],
  ["#ffdada", "#a82c44", "#39193a"],
  ["#152c40", "#9be4ca", "#ffffff"],
  ["#ffcd46", "#ed591c", "#211923"],
  ["#136152", "#80f4cd", "#ffffff"],
  ["#cfc1ff", "#6040cd", "#2e1b65"],
  ["#502247", "#ff9970", "#fff0da"],
];

export function jacketFor(slug: string) {
  let code = 0;
  for (const letter of slug) code = (code * 31 + letter.charCodeAt(0)) >>> 0;
  const index = code % jackets.length;
  const [paper, print, ink] = jackets[index];
  return { index, paper, print, ink };
}

function Print({ index }: { index: number }) {
  switch (index) {
    case 0:
      return Array.from({ length: 17 }, (_, i) => (
        <rect key={i} x="32" y="9" width="106" height="106" rx="6" transform={`rotate(${i * 4} 85 62)`} />
      ));
    case 1:
      return Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${i * 19 - 30} 130 v-72 a38 38 0 0 1 76 0 v72`} strokeWidth="8" />
      ));
    case 2:
      return Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={82 + 1.7 * i} cy="72" r={72 - i * 4} strokeWidth="2.5" />
      ));
    case 6:
      return Array.from({ length: 10 }, (_, i) => (
        <path key={i} d="M-40 136 63 35l45 26 95-95" strokeWidth="10" transform={`translate(0 ${i * 14})`} />
      ));
    case 3:
      return <g transform="rotate(24 83 70)">
        {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx="83" cy="70" rx={6 + 7 * i} ry="62" />)}
        {[-45, -30, -15, 0, 15, 30, 45].map(y => (
          <ellipse key={y} cx="83" cy={70 + y} rx={Math.sqrt(62 ** 2 - y ** 2)} ry={14 - Math.abs(y) / 5} />
        ))}
      </g>;
    case 4:
      return <>
        <circle cx="90" cy="57" r="54" fill="currentColor" />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M-10 ${51 + 7 * i}h190`} stroke="var(--paper)" strokeWidth={1 + i * 0.6} />
        ))}
      </>;
    default:
      return Array.from({ length: 15 }, (_, i) => (
        <ellipse key={i} cx="85" cy="68" rx="82" ry="23" transform={`rotate(${12 * i} 85 68)`} />
      ));
  }
}

export default function BookCover({ slug, title, image, caption }: { slug: string; title: string; image?: string | null; caption?: string }) {
  const { index, paper, print, ink } = jacketFor(slug);
  const colors = { backgroundColor: paper, color: ink, "--paper": paper };
  return (
    <span className="ui-book" style={colors} aria-hidden>
      {image ? (
        <Image src={image} alt="" fill unoptimized />
      ) : (
        <svg viewBox="0 0 164 120" fill="none" stroke="currentColor" color={print} strokeWidth="1.6">
          <Print index={index} />
        </svg>
      )}
      <span className="ui-book-heading">
        <span className="ui-book-name" dir="auto">{title}</span>
        {caption && <span className="ui-book-caption">{caption}</span>}
      </span>
    </span>
  );
}
