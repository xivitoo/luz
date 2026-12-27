import React, {useState} from 'react';
import {Zap} from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({size = 'md'}) => {
  const [failed, setFailed] = useState(false);
  const baseUrl = import.meta.env.BASE_URL || '/';
  const logoSrc = `${baseUrl}assets/aistudio/Gemini_Generated_Image_kqnh5vkqnh5vkqnh_9277ea11.jpg`;

  const px = size === 'sm' ? 36 : 42;
  const dim = size === 'sm' ? 'h-9 w-9 rounded-xl' : 'h-[42px] w-[42px] rounded-2xl';

  if (failed) {
    return (
      <span
        className={`${dim} inline-flex shrink-0 items-center justify-center bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border border-[var(--md-outline-variant)]/45`}
        aria-hidden="true"
      >
        <Zap width={20} height={20} className="h-5 w-5" />
      </span>
    );
  }

  return (
    <img
      src={logoSrc}
      alt="Logo de Luz by XivIoT"
      width={px}
      height={px}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${dim} shrink-0 object-cover bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/45`}
    />
  );
};
