import React from 'react';

export interface StudioIconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const baseProps = (size: number, strokeWidth: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
  className,
  'aria-hidden': true as const,
});

export const ArrowLeft: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.35, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M13 8H3.2" />
    <path d="M7.2 4L3.2 8L7.2 12" />
  </svg>
);

export const ArrowRight: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.35, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3 8H12.8" />
    <path d="M8.8 4L12.8 8L8.8 12" />
  </svg>
);

export const ArrowUpRight: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.35, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M4.2 11.8L11.8 4.2" />
    <path d="M5.5 4.2H11.8V10.5" />
  </svg>
);

export const X: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.35, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3.5 3.5L12.5 12.5" />
    <path d="M12.5 3.5L3.5 12.5" />
  </svg>
);

export const RotateCcw: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.35, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3 6.5A5.2 5.2 0 1 1 4.2 11.4" />
    <path d="M3 2.8V6.5H6.7" />
  </svg>
);

export const SlidersHorizontal: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.35, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M2 4.5H14M2 8H14M2 11.5H14" />
    <rect x="4.5" y="3" width="2.4" height="3" fill="currentColor" stroke="none" />
    <rect x="9.5" y="6.5" width="2.4" height="3" fill="currentColor" stroke="none" />
    <rect x="6" y="10" width="2.4" height="3" fill="currentColor" stroke="none" />
  </svg>
);

export const BookOpen: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.35, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M8 4.2C6.5 3.2 4.2 3 2.2 3.5V12.5C4.2 12 6.5 12.2 8 13.2" />
    <path d="M8 4.2C9.5 3.2 11.8 3 13.8 3.5V12.5C11.8 12 9.5 12.2 8 13.2" />
    <path d="M8 4.2V13.2" />
  </svg>
);

export const Trophy: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M4.5 2.5H11.5V6.5C11.5 8.5 10 10 8 10C6 10 4.5 8.5 4.5 6.5V2.5Z" />
    <path d="M4.5 4H2.2V5.8C2.2 7 3.2 7.8 4.5 7.8" />
    <path d="M11.5 4H13.8V5.8C13.8 7 12.8 7.8 11.5 7.8" />
    <path d="M8 10V13.2M5.2 13.2H10.8" />
  </svg>
);

export const Briefcase: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="2" y="5" width="12" height="8.5" />
    <path d="M5.5 5V3H10.5V5" />
    <path d="M2 8.5H14" />
  </svg>
);

export const FileText: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3.2 2H10L12.8 4.8V14H3.2V2Z" />
    <path d="M9.8 2V5H12.8" />
    <path d="M5.5 7.8H10.5M5.5 10.6H9.2" />
  </svg>
);

export const Mail: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="1.8" y="3.2" width="12.4" height="9.6" />
    <path d="M2 3.8L8 8.6L14 3.8" />
  </svg>
);

export const Download: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M8 2.2V10.2" />
    <path d="M4.8 7.2L8 10.4L11.2 7.2" />
    <path d="M2.5 13.2H13.5" />
  </svg>
);

export const FileDown: React.FC<StudioIconProps> = Download;

export const ExternalLink: React.FC<StudioIconProps> = ArrowUpRight;

export const Check: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.45, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3 8.4L6.4 11.8L13.2 4.6" />
  </svg>
);

export const Copy: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="5.2" y="5.2" width="8.2" height="8.2" />
    <path d="M10.8 5.2V2.6H2.6V10.8H5.2" />
  </svg>
);

export const Send: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M14 2L7.2 8.8" />
    <path d="M14 2L9.5 14L7.2 8.8L2 6.5L14 2Z" />
  </svg>
);

export const PenTool: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M11.6 2.4L13.6 4.4L5.2 12.8L2.2 13.8L3.2 10.8L11.6 2.4Z" />
  </svg>
);

export const Type: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3 3.2H13M8 3.2V13M5.5 13H10.5" />
  </svg>
);

export const Eraser: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M6.8 13H13.5" />
    <path d="M3 9.4L8.8 3.6L12.6 7.4L7 13H4.6L3 11.4V9.4Z" />
  </svg>
);

export const AlertCircle: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <circle cx="8" cy="8" r="6" />
    <path d="M8 4.8V8.4M8 10.8V11.2" />
  </svg>
);

export const Disc3: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <circle cx="8" cy="8" r="6" />
    <circle cx="8" cy="8" r="1.8" />
  </svg>
);

export const GitPullRequest: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <circle cx="4.2" cy="3.8" r="1.6" />
    <circle cx="4.2" cy="12.2" r="1.6" />
    <circle cx="11.8" cy="12.2" r="1.6" />
    <path d="M4.2 5.4V10.6M11.8 10.6V6C11.8 4.6 10.8 3.8 9.2 3.8H7.8" />
  </svg>
);

export const Palette: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="2.2" y="2.2" width="11.6" height="11.6" />
    <path d="M2.2 8H13.8M8 2.2V13.8" />
  </svg>
);

export const Play: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <polygon points="4.5,3 13,8 4.5,13" fill="currentColor" stroke="none" />
  </svg>
);

export const Pause: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="4" y="3" width="2.6" height="10" fill="currentColor" stroke="none" />
    <rect x="9.4" y="3" width="2.6" height="10" fill="currentColor" stroke="none" />
  </svg>
);

export const SkipForward: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <polygon points="3,3.2 10.2,8 3,12.8" fill="currentColor" stroke="none" />
    <path d="M12.2 3.4V12.6" strokeWidth="1.6" />
  </svg>
);

export const Eye: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M1.8 8C3.3 5 5.4 3.8 8 3.8C10.6 3.8 12.7 5 14.2 8C12.7 11 10.6 12.2 8 12.2C5.4 12.2 3.3 11 1.8 8Z" />
    <circle cx="8" cy="8" r="1.8" />
  </svg>
);

export const EyeOff: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M2 2L14 14" />
    <path d="M4.2 5.2C3.1 6 2.3 7 1.8 8C3.3 11 5.4 12.2 8 12.2C9.2 12.2 10.3 11.9 11.2 11.4" />
    <path d="M7 3.9C7.3 3.8 7.7 3.8 8 3.8C10.6 3.8 12.7 5 14.2 8C13.8 8.8 13.2 9.5 12.6 10.1" />
  </svg>
);

export const Maximize2: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M9.5 2.5H13.5V6.5M6.5 13.5H2.5V9.5M13.5 2.5L9 7M2.5 13.5L7 9" />
  </svg>
);

export const Square: React.FC<StudioIconProps> = ({ size = 14, strokeWidth = 1.3, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="2.5" y="2.5" width="11" height="11" />
  </svg>
);
