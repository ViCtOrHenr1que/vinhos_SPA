import { useId } from 'react';

/** Ilustração da taça usada no topo da página inicial. Decorativa. */
export function WineGlassArt({ className }: { className?: string }) {
  const clipId = useId();
  const bowl = 'M45 20C40 92 56 150 100 160 144 150 160 92 155 20Z';
  return (
    <svg className={className} viewBox="0 0 200 290" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clipId}>
          <path d={bowl} />
        </clipPath>
      </defs>
      <ellipse cx="100" cy="276" rx="70" ry="9" fill="#000" opacity=".25" />
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="86" width="200" height="90" fill="#8e2238" />
        <rect x="0" y="120" width="200" height="60" fill="#6e1a2d" />
        <ellipse cx="100" cy="86" rx="56" ry="6" fill="#b4425a" />
      </g>
      <path d={bowl} fill="#fff" fillOpacity=".05" stroke="#f3e6d3" strokeOpacity=".75" strokeWidth="2.5" />
      <path
        d="M62 38c-2 40 4 74 20 96"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M100 160v100" stroke="#f3e6d3" strokeOpacity=".8" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="100" cy="266" rx="46" ry="8" fill="none" stroke="#f3e6d3" strokeOpacity=".8" strokeWidth="2.5" />
    </svg>
  );
}
