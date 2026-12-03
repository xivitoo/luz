import React, {useState} from 'react';
import {Zap} from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({size = 'md'}) => {
  const [failed, setFailed] = useState(false);
  const baseUrl = import.meta.env.BASE_URL || '/';
  const logoSrc = `${baseUrl}assets/aistudio/Gemini_Generated_Image_kqnh5vkqnh5vkqnh_9277ea11.jpg`;

  const dim = size === 'sm' ? 'h-9 w-9 rounded-lg' : 'h-10 w-10 rounded-xl';

  if (failed) {
    return (
      <span
        className={`${dim} inline-flex shrink-0 items-center justify-center bg-black text-white border border-neutral-200 dark:border-neutral-800`}
        aria-hidden="true"
      >
        <Zap className="h-5 w-5" />
      </span>
    );
  }

  return (
    <img
      src={logoSrc}
      alt="Logo de Luz by XivIoT"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${dim} shrink-0 object-cover bg-black border border-neutral-200 dark:border-neutral-800`}
    />
  );
};
