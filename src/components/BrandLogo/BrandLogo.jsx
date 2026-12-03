import React from 'react';

const BrandLogo = ({ lang = 'ar', size = 40, showTagline = false }) => {
  return (
    <span className="nibras-brand">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="nibras-emblem"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="nibrasMarkGrad"
            x1="14"
            y1="10"
            x2="50"
            y2="54"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#e5b162" />
            <stop offset="52%" stopColor="#d96b43" />
            <stop offset="100%" stopColor="#6b9e78" />
          </linearGradient>
          <linearGradient
            id="nibrasCoreBg"
            x1="4"
            y1="4"
            x2="60"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#28211d" />
            <stop offset="100%" stopColor="#14110f" />
          </linearGradient>
        </defs>

        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="17"
          fill="url(#nibrasCoreBg)"
          stroke="url(#nibrasMarkGrad)"
          strokeWidth="2.2"
          strokeOpacity="0.72"
        />

        <circle
          cx="32"
          cy="27"
          r="15"
          stroke="#e5b162"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />

        <path
          d="M32 11L43.5 27L32 42.5L20.5 27L32 11Z"
          fill="url(#nibrasMarkGrad)"
          fillOpacity="0.2"
          stroke="url(#nibrasMarkGrad)"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        <path
          d="M19.5 38.5L32 51L44.5 38.5"
          stroke="#6b9e78"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx="32" cy="27" r="4.2" fill="#e5b162" />
      </svg>

      <span className="nibras-wordmark-wrap">
        <span className="nibras-wordmark">
          {lang === 'ar' ? (
            <>
              نِبـ<span className="brand-gradient">راس</span>
            </>
          ) : (
            <>
              NIB<span className="brand-gradient">RAS</span>
            </>
          )}
        </span>
        {showTagline && (
          <span className="nibras-tagline">
            {lang === 'ar' ? 'منصة المعرفة التفاعلية' : 'Knowledge Arena'}
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
