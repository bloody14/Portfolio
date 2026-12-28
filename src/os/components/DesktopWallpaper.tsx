import type { WallpaperTheme } from '../store/usePreferencesStore.ts';

export interface DesktopWallpaperProps {
  readonly theme: WallpaperTheme;
}

export function DesktopWallpaper({ theme }: DesktopWallpaperProps) {
  if (theme === 'parchment') {
    return (
      <div
        aria-hidden="true"
        className="os-wallpaper-parchment pointer-events-none absolute inset-0 z-0"
      />
    );
  }

  if (theme === 'dusk') {
    return (
      <div
        aria-hidden="true"
        className="os-wallpaper-dusk pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-55"
        >
          <defs>
            <radialGradient id="duskGlowA" cx="28%" cy="32%" r="48%">
              <stop offset="0%" stopColor="#B86B86" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#272A36" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="duskGlowB" cx="76%" cy="62%" r="46%">
              <stop offset="0%" stopColor="#6BA6AB" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#2E4145" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#duskGlowA)" />
          <rect width="1440" height="900" fill="url(#duskGlowB)" />
          <path
            d="M0 640 C260 580, 520 690, 820 620 C1080 560, 1280 650, 1440 600 L1440 900 L0 900 Z"
            fill="#1E282C"
            fillOpacity="0.55"
          />
          <circle cx="240" cy="180" r="1.5" fill="#F2EDE0" fillOpacity="0.7" />
          <circle cx="520" cy="110" r="1.2" fill="#F2EDE0" fillOpacity="0.6" />
          <circle cx="880" cy="150" r="1.8" fill="#F2EDE0" fillOpacity="0.75" />
          <circle cx="1180" cy="210" r="1.3" fill="#F2EDE0" fillOpacity="0.55" />
          <circle cx="1310" cy="100" r="1.6" fill="#F2EDE0" fillOpacity="0.65" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="os-wallpaper-horizon pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="skyWash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCE7F0" />
            <stop offset="45%" stopColor="#AEC4DA" />
            <stop offset="100%" stopColor="#7C9CB9" />
          </linearGradient>
          <linearGradient id="ridgeFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#89A6C0" />
            <stop offset="100%" stopColor="#6D8CA9" />
          </linearGradient>
          <linearGradient id="ridgeMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6F8EA9" />
            <stop offset="100%" stopColor="#56738E" />
          </linearGradient>
          <linearGradient id="ridgeNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#597794" />
            <stop offset="100%" stopColor="#435F7A" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#skyWash)" />

        <path
          d="M0 240 C220 180, 440 280, 740 220 C1020 165, 1240 250, 1440 205 L1440 900 L0 900 Z"
          fill="#C2D5E6"
          fillOpacity="0.6"
        />
        <path
          d="M0 390 C280 325, 510 420, 810 355 C1090 295, 1270 380, 1440 340 L1440 900 L0 900 Z"
          fill="url(#ridgeFar)"
        />
        <path
          d="M0 535 C250 475, 480 565, 760 500 C1040 435, 1230 520, 1440 485 L1440 900 L0 900 Z"
          fill="url(#ridgeMid)"
        />
        <path
          d="M0 675 C320 620, 620 710, 960 645 C1190 600, 1340 655, 1440 635 L1440 900 L0 900 Z"
          fill="url(#ridgeNear)"
        />
        <path
          d="M0 785 C390 745, 810 825, 1440 765 L1440 900 L0 900 Z"
          fill="#3B536A"
          fillOpacity="0.65"
        />
      </svg>
    </div>
  );
}
