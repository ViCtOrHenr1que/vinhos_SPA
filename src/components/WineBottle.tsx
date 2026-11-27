import type { WineType } from '../types';

const PALETTE: Record<WineType, { glass: string; capsule: string; label: string; accent: string }> = {
  tinto: { glass: '#3b0d18', capsule: '#7a1f33', label: '#f6eee2', accent: '#7a1f33' },
  branco: { glass: '#a9a35a', capsule: '#e3d59c', label: '#fbf7ec', accent: '#8a7a2a' },
  rose: { glass: '#e6a1ac', capsule: '#c46b7b', label: '#fff6f3', accent: '#b04a5e' },
  espumante: { glass: '#23382a', capsule: '#c9a24a', label: '#f8f1e1', accent: '#9a7a2c' },
  sobremesa: { glass: '#6d3410', capsule: '#341807', label: '#f7ecd9', accent: '#8f4a17' },
};

interface WineBottleProps {
  type: WineType;
  className?: string;
}

/** Ilustração vetorial de garrafa, colorida conforme o estilo do vinho. Decorativa. */
export function WineBottle({ type, className }: WineBottleProps) {
  const c = PALETTE[type];
  return (
    <svg className={className} viewBox="0 0 60 200" aria-hidden="true" focusable="false">
      <path
        d="M24 4h12v52c0 10 16 18 16 36v96a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V92c0-18 16-26 16-36Z"
        fill={c.glass}
      />
      <rect x="22.5" y="2" width="15" height={type === 'espumante' ? 40 : 22} rx="2.5" fill={c.capsule} />
      <rect x="12.5" y="112" width="35" height="52" rx="3" fill={c.label} />
      <rect x="18" y="122" width="24" height="3" rx="1.5" fill={c.accent} />
      <rect x="21" y="130" width="18" height="2" rx="1" fill={c.accent} opacity=".55" />
      <circle cx="30" cy="147" r="6" fill="none" stroke={c.accent} strokeWidth="1.4" opacity=".8" />
      <rect x="13" y="96" width="3.5" height="86" rx="1.75" fill="#fff" opacity=".16" />
    </svg>
  );
}
