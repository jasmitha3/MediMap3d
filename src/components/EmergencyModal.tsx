import React, { useState, useEffect } from 'react';
import { X, PhoneCall, AlertTriangle, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEmergencyFloor: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  onOpenEmergencyFloor,
}) => {
  const [callTriggered, setCallTriggered] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCallTriggered(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCallNow = () => {
    setCallTriggered(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-red-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Red Emergency Header */}
        <div className="bg-red-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 id="emergency-modal-title" className="font-display font-bold text-lg">
                Emergency Path — Ground Floor
              </h2>
              <p className="text-xs text-red-100">24x7 Trauma &amp; Immediate Triage · Room G-02</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close emergency popup"
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Fastest Route Summary */}
          <div className="bg-red-50/70 border border-red-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-red-700 uppercase tracking-wide">Fastest Route</span>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-red-700 bg-white px-2.5 py-1 rounded-lg border border-red-200">
                <Clock className="w-3.5 h-3.5" />1 min walk
              </span>
            </div>

            <p className="font-display font-bold text-base text-slate-900 flex flex-wrap items-center gap-1.5">
              <span>Entrance</span>
              <ArrowRight className="w-4 h-4 text-red-600 shrink-0" />
              <span>Straight</span>
              <ArrowRight className="w-4 h-4 text-red-600 shrink-0" />
              <span className="text-red-700">Emergency Ward on Ground Floor</span>
            </p>
          </div>

          {/* Animated Emergency Route Graphic */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3">
            <svg viewBox="0 0 460 110" className="w-full h-auto bg-white rounded-xl border border-slate-100">
              <line
                x1="56"
                y1="55"
                x2="400"
                y2="55"
                stroke="#fecaca"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <line
                x1="56"
                y1="55"
                x2="400"
                y2="55"
                stroke="#dc2626"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="8 10"
                className="animate-dash-flow"
              />

              {/* Entrance */}
              <g transform="translate(56, 55)">
                <circle r="10" fill="#0f172a" />
                <circle r="4" fill="#ffffff" />
                <text x="0" y="28" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
                  MAIN ENTRANCE
                </text>
              </g>

              {/* Straight Corridor */}
              <g transform="translate(228, 55)">
                <rect x="-42" y="-32" width="84" height="20" rx="6" fill="#fef2f2" stroke="#fca5a5" />
                <text x="0" y="-19" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">
                  STRAIGHT 20m
                </text>
              </g>

              {/* Emergency Ward */}
              <g transform="translate(400, 55)">
                <circle r="13" fill="#dc2626" stroke="#ffffff" strokeWidth="2.5" />
                <path d="M0 -5V5M-5 0H5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <text x="-12" y="28" textAnchor="middle" fontSize="10" fontWeight="700" fill="#dc2626">
                  EMERGENCY (G-02)
                </text>
              </g>
            </svg>
          </div>

          {/* Hospital Emergency Phone + Call Now */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">24x7 Hospital Emergency Helpline</p>
              <p className="font-mono font-bold text-xl text-slate-900 mt-0.5 tabular-nums">+91 98765 43210</p>
            </div>

            <a
              href="tel:+919876543210"
              onClick={handleCallNow}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm shadow-sm shadow-red-600/25 transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Now</span>
            </a>
          </div>

          {callTriggered && (
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Dialing Hospital Emergency Dispatch (+91 98765 43210)...</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEmergencyFloor();
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              View Emergency Ward on 3D Floor Map →
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
