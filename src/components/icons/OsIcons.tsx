import type { AppId } from '../../data/verified/types.ts';

export interface IconProps {
  readonly className?: string;
}

export function DesktopFolderIcon({ className = 'h-10 w-11' }: IconProps) {
  return (
    <svg viewBox="0 0 48 42" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 9C4 6.79086 5.79086 5 8 5H17.5C18.6935 5 19.8381 5.47411 20.682 6.31802L22.864 8.5H40C42.2091 8.5 44 10.2909 44 12.5V34C44 36.2091 42.2091 38 40 38H8C5.79086 38 4 36.2091 4 34V9Z"
        fill="#E6B85C"
        stroke="#2B2723"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M4 13.5H44" stroke="#2B2723" strokeWidth="1.9" strokeLinecap="round" />
      <rect x="8.5" y="18" width="12" height="2.2" rx="1" fill="#FFFDF7" fillOpacity="0.65" />
    </svg>
  );
}

export function DottedPortraitPlaceholder({ className = 'h-24 w-24' }: IconProps) {
  return (
    <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className={className}>
      <rect
        x="3"
        y="3"
        width="90"
        height="90"
        rx="12"
        fill="#EDE6D7"
        stroke="#2B2723"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <circle
        cx="48"
        cy="37"
        r="15"
        fill="#D8ECEB"
        stroke="#2B2723"
        strokeWidth="2"
        strokeDasharray="3.5 3"
      />
      <path
        d="M23 79C25.5 64 35 57 48 57C61 57 70.5 64 73 79"
        fill="#DDE8DD"
        stroke="#2B2723"
        strokeWidth="2"
        strokeDasharray="3.5 3"
        strokeLinecap="round"
      />
      <circle cx="43" cy="36" r="1.6" fill="#2B2723" />
      <circle cx="53" cy="36" r="1.6" fill="#2B2723" />
      <path d="M44 42C46 44 50 44 52 42" stroke="#2B2723" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function TrashBinIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="6.5" y="7.5" width="15" height="17" rx="2.5" fill="#E3DAC8" stroke="#2B2723" strokeWidth="1.8" />
      <path d="M4.5 7.5H23.5" stroke="#2B2723" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M11 4.5H17" stroke="#2B2723" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M11 11.5V20.5M14 11.5V20.5M17 11.5V20.5" stroke="#2B2723" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function AppGlyphIcon({
  appId,
  className = 'h-7 w-7'
}: {
  readonly appId: AppId;
  readonly className?: string;
}) {
  switch (appId) {
    case 'about':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="22" height="22" rx="5" fill="#7CA0C1" stroke="#2B2723" strokeWidth="1.8" />
          <path d="M14 3V25" stroke="#2B2723" strokeWidth="1.4" />
          <path d="M14 3H20C22.76 3 25 5.24 25 8V20C25 22.76 22.76 25 20 25H14V3Z" fill="#D8ECEB" />
          <circle cx="9.5" cy="11" r="1.3" fill="#1D1E1C" />
          <circle cx="18.5" cy="11" r="1.3" fill="#1D1E1C" />
          <path d="M9.5 17C11 19 17 19 18.5 17" stroke="#1D1E1C" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="22" height="22" rx="5" fill="#F7E8C4" stroke="#2B2723" strokeWidth="1.8" />
          <path
            d="M6.5 9.5C6.5 8.67 7.17 8 8 8H12L13.5 9.8H20C20.83 9.8 21.5 10.47 21.5 11.3V19C21.5 19.83 20.83 20.5 20 20.5H8C7.17 20.5 6.5 19.83 6.5 19V9.5Z"
            fill="#E6B85C"
            stroke="#2B2723"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'resume':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="22" height="22" rx="5" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.8" />
          <rect x="7" y="6.5" width="14" height="4" rx="1" fill="#C95B48" stroke="#2B2723" strokeWidth="1.3" />
          <path d="M7.5 14H20.5M7.5 17.5H20.5M7.5 21H15.5" stroke="#2B2723" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'terminal':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="22" height="22" rx="5" fill="#1B1D1B" stroke="#2B2723" strokeWidth="1.8" />
          <path
            d="M8 10.5L12.2 14L8 17.5"
            stroke="#74B9BE"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 17.5H20" stroke="#8FB893" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'backend-studio':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="22" height="22" rx="5" fill="#6BA6AB" stroke="#2B2723" strokeWidth="1.8" />
          <rect x="6.5" y="7" width="15" height="4" rx="1.2" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.4" />
          <rect x="6.5" y="12" width="15" height="4" rx="1.2" fill="#F7E8C4" stroke="#2B2723" strokeWidth="1.4" />
          <rect x="6.5" y="17" width="15" height="4" rx="1.2" fill="#DDE8DD" stroke="#2B2723" strokeWidth="1.4" />
        </svg>
      );
    case 'personal':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="22" height="22" rx="5" fill="#F7E8C4" stroke="#2B2723" strokeWidth="1.8" />
          <path
            d="M14 20.5C14 20.5 7.5 16.5 7.5 11.7C7.5 9.6 9.1 8 11.1 8C12.4 8 13.4 8.7 14 9.7C14.6 8.7 15.6 8 16.9 8C18.9 8 20.5 9.6 20.5 11.7C20.5 16.5 14 20.5 14 20.5Z"
            fill="#C95B48"
            stroke="#2B2723"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'rag-lab':
    case 'agent-mcp-studio':
    case 'llm-studio':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="22" height="22" rx="5" fill="#8FB893" stroke="#2B2723" strokeWidth="1.8" />
          <circle cx="14" cy="9.5" r="2.2" fill="#E6B85C" stroke="#2B2723" strokeWidth="1.4" />
          <circle cx="9.5" cy="17.5" r="2.2" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.4" />
          <circle cx="18.5" cy="17.5" r="2.2" fill="#C95B48" stroke="#2B2723" strokeWidth="1.4" />
          <path d="M13 11.5L10.5 15.5M15 11.5L17.5 15.5M11.7 17.5H16.3" stroke="#2B2723" strokeWidth="1.4" />
        </svg>
      );
  }
}

export function ContactMailIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="22" height="22" rx="5" fill="#6BA6AB" stroke="#2B2723" strokeWidth="1.8" />
      <rect x="6" y="8" width="16" height="12" rx="2" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.6" />
      <path d="M7 9.5L14 14.8L21 9.5" stroke="#2B2723" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchGlyphIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12.7 12.7L17 17" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function WifiStatusIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M3 8C7 4.6 13 4.6 17 8" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M5.8 11C8.3 8.8 11.7 8.8 14.2 11" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <circle cx="10" cy="14.5" r="1.35" fill="currentColor" />
    </svg>
  );
}

export function BatteryStatusIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 22 16" fill="none" aria-hidden="true" className={className}>
      <rect x="1.5" y="3" width="16.5" height="10" rx="2" stroke="currentColor" strokeWidth="1.65" />
      <rect x="4" y="5.5" width="9.5" height="5" rx="0.8" fill="currentColor" />
      <path d="M19.5 6V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function AppsGridIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="22" height="22" rx="5" fill="#F7E8C4" stroke="#2B2723" strokeWidth="1.8" />
      <rect x="7" y="7" width="5.5" height="5.5" rx="1.2" fill="#6BA6AB" stroke="#2B2723" strokeWidth="1.4" />
      <rect x="15.5" y="7" width="5.5" height="5.5" rx="1.2" fill="#E6B85C" stroke="#2B2723" strokeWidth="1.4" />
      <rect x="7" y="15.5" width="5.5" height="5.5" rx="1.2" fill="#8FB893" stroke="#2B2723" strokeWidth="1.4" />
      <rect x="15.5" y="15.5" width="5.5" height="5.5" rx="1.2" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.4" />
    </svg>
  );
}

export function AssistantBotIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="22" height="22" rx="5" fill="#D4ECEC" stroke="#2B2723" strokeWidth="1.8" />
      <path d="M14 6.5V9" stroke="#2B2723" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="14" cy="5.8" r="1.2" fill="#E6B85C" stroke="#2B2723" strokeWidth="1.2" />
      <rect x="7" y="9" width="14" height="10.5" rx="2.5" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.6" />
      <circle cx="11.2" cy="13.5" r="1.25" fill="#2B2723" />
      <circle cx="16.8" cy="13.5" r="1.25" fill="#2B2723" />
      <path d="M11 16.5H17" stroke="#2B2723" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
