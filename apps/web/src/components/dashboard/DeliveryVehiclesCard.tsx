import React from 'react';

interface DeliveryVehiclesCardProps {
  vehicleCount?: number;
  statusLabel?: string;
  deltaText?: string;
}

export function DeliveryVehiclesCard({
  vehicleCount = 29,
  statusLabel = 'On-route',
  deltaText = '+3.85% than last Week'
}: DeliveryVehiclesCardProps) {
  return (
    <div className="tailadmin-subcard vehicles-card" role="region" aria-label="Delivery Vehicles">
      <div className="subcard-header">
        <div>
          <h4 className="subcard-title-strong">Delivery Vehicles</h4>
          <span className="subcard-subtitle">Vehicles operating on the road</span>
        </div>
        <button
          type="button"
          className="subcard-menu-btn"
          aria-label="Vehicle fleet options"
          title="More options"
        >
          •••
        </button>
      </div>

      <div className="vehicles-body-row">
        <div className="vehicles-info-col">
          <div className="vehicles-big-number font-mono">{vehicleCount}</div>
          <div className="vehicles-delta-text">{deltaText}</div>
          <div className="vehicle-status-pill">
            <span className="pulse-dot" aria-hidden="true" />
            <span>{statusLabel}</span>
          </div>
        </div>

        {/* Cold-Chain Refrigerated Delivery Vehicle SVG */}
        <div className="vehicle-svg-wrap" aria-hidden="true">
          <svg width="150" height="90" viewBox="0 0 150 90" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Ground shadow */}
            <ellipse cx="75" cy="80" rx="65" ry="7" fill="rgba(0,0,0,0.08)" />

            {/* Truck Container / Cargo Box */}
            <path
              d="M10 24C10 21.7909 11.7909 20 14 20H94C96.2091 20 98 21.7909 98 24V64H10V24Z"
              fill="#F1F5F9"
              stroke="#CBD5E1"
              strokeWidth="2"
            />
            {/* Refrigeration Unit on top of cargo box */}
            <rect x="18" y="14" width="30" height="6" rx="2" fill="#94A3B8" />
            <line x1="22" y1="17" x2="44" y2="17" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />

            {/* Reefer Cold Chain Logo decal on container */}
            <rect x="24" y="32" width="50" height="20" rx="3" fill="#E2E8F0" />
            <path d="M49 37V47M44 42H54M45.5 38.5L52.5 45.5M45.5 45.5L52.5 38.5" stroke="#3C50E0" strokeWidth="1.5" strokeLinecap="round" />

            {/* Truck Cabin */}
            <path
              d="M98 34H118C121.314 34 124.3 35.6 126 38.4L133.5 50.8C134.5 52.4 135 54.2 135 56.1V64H98V34Z"
              fill="#E2E8F0"
              stroke="#CBD5E1"
              strokeWidth="2"
            />
            {/* Cabin Windshield */}
            <path
              d="M103 38H117C118.8 38 120.4 39 121.3 40.5L126.8 49H103V38Z"
              fill="#94A3B8"
              opacity="0.7"
            />
            {/* Headlight */}
            <rect x="131" y="58" width="4" height="4" rx="1" fill="#FBBF24" />

            {/* Truck Chassis / Base */}
            <rect x="12" y="64" width="120" height="6" fill="#475569" />

            {/* Left Wheel */}
            <circle cx="32" cy="70" r="10" fill="#1E293B" />
            <circle cx="32" cy="70" r="5" fill="#94A3B8" />
            <circle cx="32" cy="70" r="2" fill="#E2E8F0" />

            {/* Right Wheel */}
            <circle cx="112" cy="70" r="10" fill="#1E293B" />
            <circle cx="112" cy="70" r="5" fill="#94A3B8" />
            <circle cx="112" cy="70" r="2" fill="#E2E8F0" />
          </svg>
        </div>
      </div>
    </div>
  );
}
