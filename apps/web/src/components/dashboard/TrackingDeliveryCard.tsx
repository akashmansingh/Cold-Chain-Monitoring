import React from 'react';

export function formatTrackingId(id: string): string {
  if (!id) return '';
  return id.startsWith('#') ? id : `#${id}`;
}

export function getTimelineStepState(state: 'completed' | 'active' | 'pending'): string {
  switch (state) {
    case 'completed':
      return 'step-completed';
    case 'active':
      return 'step-active';
    default:
      return 'step-pending';
  }
}

interface TrackingDeliveryCardProps {
  trackingId?: string;
  status?: string;
  courierName?: string;
  courierRole?: string;
  onChat?: () => void;
  onCall?: () => void;
}

export function TrackingDeliveryCard({
  trackingId = '#28745-72809bjk',
  status = 'In Transit',
  courierName = 'Devid walthen',
  courierRole = 'Courier',
  onChat,
  onCall
}: TrackingDeliveryCardProps) {
  const formattedId = formatTrackingId(trackingId);

  return (
    <div className="tailadmin-tracking-card" role="region" aria-label="Tracking Delivery">
      {/* Header */}
      <div className="tracking-header">
        <div>
          <h3 className="tracking-title">Tracking Delivery</h3>
          <p className="tracking-subtitle">Last viewed delivery history</p>
        </div>
        <button
          type="button"
          className="subcard-menu-btn"
          aria-label="Tracking options"
          title="More options"
        >
          •••
        </button>
      </div>

      {/* Embedded Vector Map Preview */}
      <div className="tracking-map-preview" aria-label="Route map preview">
        <svg
          viewBox="0 0 340 160"
          className="map-svg-canvas"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Background Map Terrain */}
          <rect width="340" height="160" fill="#E2E8F0" />
          <path d="M0 60 Q90 90 180 50 T340 80 L340 160 L0 160 Z" fill="#E8EDF2" />

          {/* Road Network */}
          <path d="M40 0 L40 160" stroke="#CBD5E1" strokeWidth="6" />
          <path d="M0 80 L340 80" stroke="#CBD5E1" strokeWidth="5" />
          <path d="M120 0 L240 160" stroke="#CBD5E1" strokeWidth="4" />
          <path d="M40 80 Q140 110 240 80 T340 120" stroke="#CBD5E1" strokeWidth="5" />

          {/* Active Navigation Route Path */}
          <path
            d="M40 40 L130 80 L200 65 L260 110"
            stroke="#3C50E0"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="6 4"
          />

          {/* Road Labels */}
          <text x="46" y="30" fill="#94A3B8" fontSize="8" fontFamily="sans-serif">United Nations Rd</text>
          <text x="80" y="74" fill="#94A3B8" fontSize="8" fontFamily="sans-serif">Road No. 4</text>
          <text x="210" y="55" fill="#64748B" fontSize="10" fontWeight="600" fontFamily="sans-serif">Pimjo</text>
          <text x="270" y="70" fill="#64748B" fontSize="9" fontWeight="500" fontFamily="sans-serif">VATARA</text>

          {/* Destination Pin Marker */}
          <g transform="translate(200, 65)">
            <circle cx="0" cy="0" r="14" fill="#3C50E0" opacity="0.2" />
            <circle cx="0" cy="0" r="8" fill="#3C50E0" />
            <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
          </g>

          {/* Map Controls Badge */}
          <rect x="10" y="10" width="46" height="18" rx="3" fill="#FFFFFF" opacity="0.9" />
          <text x="16" y="22" fill="#475569" fontSize="8" fontWeight="600" fontFamily="sans-serif">Maps ▾</text>
        </svg>
      </div>

      {/* Tracking ID & Status Header */}
      <div className="tracking-id-row">
        <div>
          <span className="tracking-id-label">Tracking ID</span>
          <div className="tracking-id-value font-mono">{formattedId}</div>
        </div>
        <span className="tracking-status-badge">{status}</span>
      </div>

      {/* Vertical Stepper Timeline */}
      <div className="tracking-stepper" aria-label="Delivery progression">
        {/* Step 1: Picked Up */}
        <div className="stepper-item step-completed">
          <div className="stepper-left">
            <div className="step-icon-circle completed">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <div className="stepper-line" />
          </div>
          <div className="stepper-content">
            <div className="step-date">12 Apr 2028</div>
            <div className="step-name">Picked up</div>
          </div>
          <div className="step-time font-mono">12:54</div>
        </div>

        {/* Step 2: In Transit */}
        <div className="stepper-item step-active">
          <div className="stepper-left">
            <div className="step-icon-circle active">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </div>
            <div className="stepper-line" />
          </div>
          <div className="stepper-content">
            <div className="step-date">12 Apr 2028</div>
            <div className="step-name">In Transit</div>
          </div>
          <div className="step-time font-mono">12:58</div>
        </div>

        {/* Step 3: Delivered */}
        <div className="stepper-item step-pending">
          <div className="stepper-left">
            <div className="step-icon-circle pending">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                <line x1="4" y1="22" x2="4" y2="15" />
              </svg>
            </div>
          </div>
          <div className="stepper-content">
            <div className="step-date">13 Apr 2028</div>
            <div className="step-name">Delivered</div>
          </div>
          <div className="step-time font-mono">--:--</div>
        </div>
      </div>

      {/* Courier Contact Card */}
      <div className="tracking-courier-card">
        <div className="courier-profile-row">
          <div className="courier-avatar" aria-hidden="true">
            <span>D</span>
          </div>
          <div className="courier-details">
            <span className="courier-role">{courierRole}</span>
            <strong className="courier-name">{courierName}</strong>
          </div>
        </div>

        <div className="courier-actions">
          <button
            type="button"
            className="courier-action-btn"
            onClick={onChat}
            aria-label={`Chat with ${courierName}`}
            title="Send message"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button
            type="button"
            className="courier-action-btn"
            onClick={onCall}
            aria-label={`Call ${courierName}`}
            title="Call courier"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
