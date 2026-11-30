import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useModalActions } from '../context/DashboardContext';

export const WarningBanner: React.FC = React.memo(() => {
  const [isVisible, setIsVisible] = useState(true);
  const { setActiveModal } = useModalActions();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full min-h-[48px] bg-gradient-to-r from-[#23324D] via-[#1F2B41] to-[#1C2436] border border-[var(--border)] rounded-[14px] px-3 py-2 shadow-[var(--card-shadow)] backdrop-blur-md flex items-center justify-between gap-2.5 text-[var(--text)] relative overflow-hidden group"
        >
          {/* Gentle background glow */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#5EA8FF]/15 rounded-full blur-2xl pointer-events-none animate-pulse [transform:translateZ(0)]" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[#35D07F]/15 rounded-full blur-2xl pointer-events-none [transform:translateZ(0)]" />

          {/* Left / Right Content in RTL: Sparkles + Title + Subtitle */}
          <div className="flex items-center gap-2.5 min-w-0 z-10">
            {/* ✨ Sparkles Icon Container */}
            <div className="w-9 h-9 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl flex items-center justify-center shrink-0 shadow-md relative">
              <Sparkles className="w-[var(--icon-sm)] h-[var(--icon-sm)] text-[var(--text)] stroke-[2] icon-white-glow drop-shadow-[0_0_8px_rgba(94,168,255,0.7)]" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#35D07F] rounded-full animate-ping" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#35D07F] rounded-full" />
            </div>

            {/* Text details */}
            <div className="flex flex-col text-right min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-bold text-[var(--text)] tracking-tight flex items-center gap-1">
                  ✨ دستیار هوشمند AI
                </span>
              </div>
              <p className="text-[12px] text-[var(--text-2)] leading-tight truncate mt-0.5">
                هوش مصنوعی اطلاعیه‌ها، پیشنهادها و پیام‌های مهم سامانه را به‌صورت هوشمند نمایش می‌دهد.
              </p>
            </div>
          </div>

          {/* Action button: مشاهده (#35D07F) & Close */}
          <div className="flex items-center gap-1.5 shrink-0 z-10">
            <button
              onClick={() => setActiveModal('sparkles')}
              className="min-h-[36px] bg-[#35D07F] hover:bg-[#35D07F]/90 text-white rounded-full font-bold px-3.5 py-1.5 text-[12px] transition-all shadow-[0_0_15px_rgba(53,208,127,0.3)] hover:scale-[1.03] active:scale-[0.97] cursor-pointer flex items-center gap-1.5"
            >
              <span>مشاهده</span>
            </button>

            <button
              onClick={() => setIsVisible(false)}
              aria-label="بستن اطلاعیه"
              className="w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-glass-hover)] transition-colors cursor-pointer"
            >
              <X className="w-[var(--icon-sm)] h-[var(--icon-sm)] stroke-[2] icon-white-glow" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});



