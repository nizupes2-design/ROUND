interface RoundLogoProps {
  className?: string;
}

const ROUND_LOGO_SRC = '/assets/aistudio/Picsart_26-12-15_11-49-41-449_0d3b5bd9.png';

export function RoundLogo({ className = 'h-7' }: RoundLogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden aspect-[2.3/1] shrink-0 select-none ${className}`}
    >
      <img
        src={ROUND_LOGO_SRC}
        alt="ROUND"
        draggable={false}
        referrerPolicy="no-referrer"
        className="w-[154%] max-w-none h-auto object-contain block -translate-y-[2%]"
      />
    </span>
  );
}
