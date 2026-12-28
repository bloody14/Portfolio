import type { AppId } from '../../data/verified/types.ts';

export interface IconProps {
  readonly className?: string;
}

export function DesktopFolderIcon({ className = 'h-11 w-12' }: IconProps) {
  return (
    <svg viewBox="0 0 48 42" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 9C4 6.79086 5.79086 5 8 5H17.5C18.6935 5 19.8381 5.47411 20.682 6.31802L22.864 8.5H40C42.2091 8.5 44 10.2909 44 12.5V34C44 36.2091 42.2091 38 40 38H8C5.79086 38 4 36.2091 4 34V9Z"
        fill="#E6B85C"
        stroke="#2E2A26"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M4 13.5H44"
        stroke="#2E2A26"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 17.5H20"
        stroke="#FFFDF7"
        strokeOpacity="0.65"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AppGlyphIcon({
  appId,
  className = 'h-6 w-6'
}: {
  readonly appId: AppId;
  readonly className?: string;
}) {
  switch (appId) {
    case 'about':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="2.5" y="4.5" width="23" height="19" rx="3.5" fill="#D8ECEB" stroke="#2E2A26" strokeWidth="1.9" />
          <circle cx="14" cy="11.5" r="3.2" fill="#E6B85C" stroke="#2E2A26" strokeWidth="1.75" />
          <path
            d="M8.5 20.2C9.4 17.5 11.4 16.2 14 16.2C16.6 16.2 18.6 17.5 19.5 20.2"
            stroke="#2E2A26"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <path
            d="M3 7.5C3 6.12 4.12 5 5.5 5H11L13.2 7.5H22.5C23.88 7.5 25 8.62 25 10V21C25 22.38 23.88 23.5 22.5 23.5H5.5C4.12 23.5 3 22.38 3 21V7.5Z"
            fill="#E6B85C"
            stroke="#2E2A26"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M3 11.5H25" stroke="#2E2A26" strokeWidth="1.75" />
          <rect x="7" y="15" width="6" height="4.5" rx="1" fill="#FFFDF7" stroke="#2E2A26" strokeWidth="1.4" />
        </svg>
      );
    case 'resume':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="5" y="3" width="18" height="22" rx="2.5" fill="#FFFDF7" stroke="#2E2A26" strokeWidth="1.9" />
          <rect x="8.5" y="6.5" width="11" height="4" rx="1" fill="#DDE8DD" stroke="#2E2A26" strokeWidth="1.4" />
          <path d="M8.5 14H19.5M8.5 17.5H19.5M8.5 21H15.5" stroke="#2E2A26" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'terminal':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="2.5" y="4.5" width="23" height="19" rx="3.5" fill="#1F2220" stroke="#2E2A26" strokeWidth="1.9" />
          <path
            d="M7.5 10.5L11.5 14L7.5 17.5"
            stroke="#74B9BE"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M13.5 17.5H19.5" stroke="#8FB893" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'backend-studio':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="4" y="4.5" width="20" height="6" rx="2" fill="#DDE8DD" stroke="#2E2A26" strokeWidth="1.8" />
          <rect x="4" y="11" width="20" height="6" rx="2" fill="#D8ECEB" stroke="#2E2A26" strokeWidth="1.8" />
          <rect x="4" y="17.5" width="20" height="6" rx="2" fill="#E6B85C" stroke="#2E2A26" strokeWidth="1.8" />
          <circle cx="8" cy="7.5" r="1" fill="#2E2A26" />
          <circle cx="8" cy="14" r="1" fill="#2E2A26" />
          <circle cx="8" cy="20.5" r="1" fill="#2E2A26" />
        </svg>
      );
    case 'system-design':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <rect x="3.5" y="4" width="8" height="7" rx="1.5" fill="#6BA6AB" stroke="#2E2A26" strokeWidth="1.75" />
          <rect x="16.5" y="4" width="8" height="7" rx="1.5" fill="#E6B85C" stroke="#2E2A26" strokeWidth="1.75" />
          <rect x="10" y="17" width="8" height="7" rx="1.5" fill="#DDE8DD" stroke="#2E2A26" strokeWidth="1.75" />
          <path d="M11.5 7.5H16.5M7.5 11V14H20.5V11M14 14V17" stroke="#2E2A26" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'rag-lab':
    case 'agent-mcp-studio':
    case 'llm-studio':
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
          <circle cx="14" cy="14" r="9.5" fill="#DDE8DD" stroke="#2E2A26" strokeWidth="1.8" />
          <circle cx="14" cy="10" r="2.2" fill="#E6B85C" stroke="#2E2A26" strokeWidth="1.5" />
          <circle cx="9.5" cy="17.5" r="2.2" fill="#6BA6AB" stroke="#2E2A26" strokeWidth="1.5" />
          <circle cx="18.5" cy="17.5" r="2.2" fill="#B84A39" stroke="#2E2A26" strokeWidth="1.5" />
          <path d="M13 12L10.5 15.5M15 12L17.5 15.5M11.7 17.5H16.3" stroke="#2E2A26" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function ContactMailIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="6" width="22" height="16" rx="2.5" fill="#F7E8C4" stroke="#2E2A26" strokeWidth="1.9" />
      <path d="M4 7.5L14 15.2L24 7.5" stroke="#2E2A26" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchGlyphIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <circle cx="8.5" cy="8.5" r="5.5" stroke="#1F201E" strokeWidth="1.75" />
      <path d="M12.7 12.7L17 17" stroke="#1F201E" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function WifiStatusIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M3 8C7 4.6 13 4.6 17 8" stroke="#1F201E" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M5.8 11C8.3 8.8 11.7 8.8 14.2 11" stroke="#1F201E" strokeWidth="1.65" strokeLinecap="round" />
      <circle cx="10" cy="14.5" r="1.35" fill="#1F201E" />
    </svg>
  );
}

export function BatteryStatusIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 22 16" fill="none" aria-hidden="true" className={className}>
      <rect x="1.5" y="3" width="16.5" height="10" rx="2" stroke="#1F201E" strokeWidth="1.65" />
      <rect x="4" y="5.5" width="9.5" height="5" rx="0.8" fill="#1F201E" />
      <path d="M19.5 6V10" stroke="#1F201E" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function AppsGridIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" fill="#D8ECEB" stroke="#2E2A26" strokeWidth="1.75" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" fill="#E6B85C" stroke="#2E2A26" strokeWidth="1.75" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" fill="#DDE8DD" stroke="#2E2A26" strokeWidth="1.75" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" fill="#FFFDF7" stroke="#2E2A26" strokeWidth="1.75" />
    </svg>
  );
}
