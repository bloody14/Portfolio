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

  if (theme === 'sage') {
    return (
      <div
        aria-hidden="true"
        className="os-wallpaper-sage pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id="sageSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6F0E6" />
              <stop offset="50%" stopColor="#BCD3BE" />
              <stop offset="100%" stopColor="#8CAE91" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#sageSky)" />
          <path d="M0 300 C280 230, 560 320, 880 250 C1150 190, 1320 270, 1440 230 L1440 900 L0 900 Z" fill="#A6C2AA" />
          <path d="M0 470 C310 410, 590 500, 910 435 C1180 385, 1330 460, 1440 420 L1440 900 L0 900 Z" fill="#769A7E" />
          <path d="M0 640 C360 580, 690 675, 1060 605 C1270 570, 1370 615, 1440 595 L1440 900 L0 900 Z" fill="#517259" />
        </svg>
      </div>
    );
  }

  if (theme === 'terracotta') {
    return (
      <div
        aria-hidden="true"
        className="os-wallpaper-terracotta pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id="terraSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F6E8D4" />
              <stop offset="50%" stopColor="#E9C29B" />
              <stop offset="100%" stopColor="#D28F6C" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#terraSky)" />
          <circle cx="1120" cy="180" r="64" fill="#FAF0DE" fillOpacity="0.6" />
          <path d="M0 360 C270 300, 540 390, 860 325 C1140 270, 1310 345, 1440 315 L1440 900 L0 900 Z" fill="#D59A73" />
          <path d="M0 530 C320 470, 640 560, 960 495 C1210 445, 1350 515, 1440 485 L1440 900 L0 900 Z" fill="#B96F53" />
          <path d="M0 700 C390 645, 760 725, 1140 665 C1310 640, 1390 675, 1440 655 L1440 900 L0 900 Z" fill="#8C4838" />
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
