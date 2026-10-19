import React from 'react';

interface ComplianceCardProps {
  complianceRate?: number;
  totalSamples?: number;
}

export function ComplianceCard({
  complianceRate = 99.4,
  totalSamples = 9258
}: ComplianceCardProps) {
  return (
    <div className="tailadmin-subcard compliance-card" role="region" aria-label="Cold-Chain Integrity and Exposure">
      <div className="subcard-header">
        <div>
          <span className="subcard-title">Total cold-chain integrity</span>
          <div className="subcard-big-val font-mono">99.4% In-Range</div>
        </div>
        <button
          type="button"
          className="subcard-menu-btn"
          aria-label="Compliance options"
          title="More options"
        >
          •••
        </button>
      </div>

      <div className="subcard-bottom-row">
        <div>
          <span className="subcard-label">Shipped quantities</span>
          <div className="subcard-stat-val font-mono">{totalSamples.toLocaleString()}</div>
        </div>

        {/* Mini Green SVG Sparkline */}
        <div className="mini-sparkline-wrap" aria-hidden="true">
          <svg width="110" height="36" viewBox="0 0 110 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M2 28C14 26 22 32 34 22C46 12 56 26 68 18C80 10 92 24 108 4"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 28C14 26 22 32 34 22C46 12 56 26 68 18C80 10 92 24 108 4V36H2V28Z"
              fill="url(#sparkline-grad)"
              opacity="0.15"
            />
            <defs>
              <linearGradient id="sparkline-grad" x1="55" y1="4" x2="55" y2="36" gradientUnits="userSpaceOnUse">
                <stop stopColor="#10b981" />
                <stop offset="1" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );
}
