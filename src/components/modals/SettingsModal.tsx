import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Settings,
  X,
  Lightbulb,
  MessageSquare,
  Mail,
  Radio,
  Moon,
  Save,
  Smartphone,
  Monitor,
  RotateCcw,
} from 'lucide-react';
import { useDashboard, useSettings } from '../../context/DashboardContext';

const toPersianDigits = (value: string) =>
  value.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);

export const SettingsModal: React.FC = () => {
  const { activeModal, closeModal, showToast } = useDashboard();
  const {
    settings,
    updatePreviewSettings,
    saveSettings,
    resetToDefaults,
    discardPreview,
  } = useSettings();

  const isOpen = activeModal === 'settings';
  const hasSavedRef = useRef(false);
  const [mobileFrameWidthLabel, setMobileFrameWidthLabel] = React.useState('۳۴۰px');

  useEffect(() => {
    if (isOpen) {
      hasSavedRef.current = false;
    }
    if (typeof window === 'undefined') return;
    const rawWidth = getComputedStyle(document.documentElement)
      .getPropertyValue('--mobile-frame-width')
      .trim();
    if (rawWidth) {
      setMobileFrameWidthLabel(toPersianDigits(rawWidth));
    }
  }, [isOpen]);

  const handleCloseWithoutSave = () => {
    if (!hasSavedRef.current) {
      discardPreview();
    }
    closeModal();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!hasSavedRef.current) {
          discardPreview();
        }
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, discardPreview, closeModal]);

  useEffect(() => {
    return () => {
      if (!hasSavedRef.current) {
        discardPreview();
      }
    };
  }, [discardPreview]);

  if (!isOpen) return null;

  const handleSaveSettings = () => {
    hasSavedRef.current = true;
    saveSettings(settings);
    showToast('تنظیمات ذخیره شد');
    closeModal();
  };

  const handleResetDefaults = () => {
    hasSavedRef.current = true;
    resetToDefaults();
    showToast('تنظیمات به پیش‌فرض بازنشانی شد');
  };

  const toggleItems = [
    {
      id: 'sms',
      title: 'اعلان‌های پیامکی',
      description: 'نمایش اعلان‌های پیامکی در زنگ و پنل اعلان‌ها',
      icon: MessageSquare,
      iconBg: 'bg-[var(--status-info-bg)] text-[var(--status-info-text)] border-[var(--status-info-border)]',
      value: settings.smsNotify,
      onChange: () =>
        updatePreviewSettings((prev) => ({ ...prev, smsNotify: !prev.smsNotify })),
    },
    {
      id: 'email',
      title: 'اعلان‌های ایمیل',
      description: 'نمایش اعلان‌های ایمیلی در زنگ و پنل اعلان‌ها',
      icon: Mail,
      iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      value: settings.emailNotify,
      onChange: () =>
        updatePreviewSettings((prev) => ({ ...prev, emailNotify: !prev.emailNotify })),
    },
    {
      id: 'online',
      title: 'نمایش وضعیت آنلاین',
      description: 'نمایش نقطه‌ی سبز وضعیت کنار آواتار و هدر',
      icon: Radio,
      iconBg: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      value: settings.showOnlineStatus,
      onChange: () =>
        updatePreviewSettings((prev) => ({ ...prev, showOnlineStatus: !prev.showOnlineStatus })),
    },
    {
      id: 'night',
      title: 'حالت شب',
      description: 'تغییر بین تم تیره (روشن) و تم آبی فیروزه‌ای روشن (خاموش)',
      icon: Moon,
      iconBg: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
      value: settings.darkMode,
      onChange: () =>
        updatePreviewSettings((prev) => ({ ...prev, darkMode: !prev.darkMode })),
    },
    {
      id: 'autosave',
      title: 'ذخیره خودکار',
      description: 'نگهداری و بازیابی خودکار پیش‌نویس فرم‌ها در مرورگر',
      icon: Save,
      iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      value: settings.autoSave,
      onChange: () =>
        updatePreviewSettings((prev) => ({ ...prev, autoSave: !prev.autoSave })),
    },
  ];

  return (
    <AnimatePresence>
      <div
        dir="rtl"
        data-modal-backdrop
        onClick={(e) => {
          if (e.target === e.currentTarget) handleCloseWithoutSave();
        }}
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-2 sm:p-4 bg-[var(--backdrop)] backdrop-blur-sm"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          data-modal-panel
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="w-full max-w-[420px] bg-[var(--surface)] border border-[var(--border-strong)] rounded-[14px] shadow-[var(--card-shadow)] text-[var(--text-strong)] flex flex-col max-h-[calc(var(--vvh,100dvh)-16px)] max-w-[calc(100vw-16px)] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-[14px] border-b border-[var(--border)] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-[var(--surface-2)] text-[var(--text-strong)] rounded-xl border border-[var(--border)] flex items-center justify-center shrink-0">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-[var(--text)]">تنظیمات سامانه</h2>
                <p className="text-[12px] text-[var(--text-2)]">سفارشی‌سازی رابط کاربری و اعلان‌ها</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloseWithoutSave}
              aria-label="بستن"
              className="w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-[14px] space-y-[8px]">
            {/* 1. Suggestion Banner */}
            <div className="p-[10px] bg-amber-500/10 border border-amber-500/30 rounded-[14px] flex items-center gap-2.5 text-amber-200/90 shadow-sm">
              <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-xl shrink-0">
                <Lightbulb className="w-5 h-5" />
              </div>
              <p className="text-[12px] font-medium leading-relaxed">
                با تغییر هر گزینه پیش‌نمایش زنده روی سامانه اعمال می‌شود؛ برای ثبت نهایی ذخیره را بزنید.
              </p>
            </div>

            {/* 2. Settings Toggle List */}
            <div className="space-y-[8px]">
              {toggleItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={item.onChange}
                    className="p-[10px] bg-[var(--surface-item)] hover:bg-[var(--surface-hover)] rounded-[14px] border border-[var(--border)] transition-all flex items-center justify-between gap-2.5 cursor-pointer select-none group"
                  >
                    {/* Icon + Title on the right */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center border shrink-0 transition-transform group-hover:scale-105 ${item.iconBg}`}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-bold text-[var(--text)]">{item.title}</h4>
                        <p className="text-[12px] text-[var(--text-2)]">{item.description}</p>
                      </div>
                    </div>

                    {/* Interactive Animated Toggle Switch (40x22px) */}
                    <div
                      role="switch"
                      aria-checked={item.value}
                      className={`relative w-[40px] h-[22px] rounded-full transition-colors duration-300 p-[3px] flex items-center shrink-0 dir-ltr ${
                        item.value ? 'bg-[var(--switch-on-bg)]' : 'bg-[var(--switch-off-bg)]'
                      }`}
                    >
                      <motion.div
                        animate={{ x: item.value ? 18 : 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        className="w-[16px] h-[16px] bg-white rounded-full shadow-md pointer-events-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile / Fullscreen Frame Mode option */}
            <div className="p-[10px] bg-[var(--surface-item)] rounded-[14px] border border-[var(--border)] flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--accent)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  {settings.isCompactFrame ? (
                    <Smartphone className="w-5 h-5" />
                  ) : (
                    <Monitor className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-[var(--text)]">حالت نمایش قاب موبایل</h4>
                  <p className="text-[12px] text-[var(--text-2)]">
                    تغییر عرض صفحه در دسکتاپ (ستون {mobileFrameWidthLabel} / تمام‌عرض)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  updatePreviewSettings((prev) => ({
                    ...prev,
                    isCompactFrame: !prev.isCompactFrame,
                  }));
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[13px] font-semibold border transition-all cursor-pointer shrink-0 ${
                  settings.isCompactFrame
                    ? 'bg-[var(--menu-active-bg)] text-[var(--menu-active-text)] border-[var(--menu-active-bg)]'
                    : 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border)]'
                }`}
              >
                {settings.isCompactFrame ? 'قاب موبایل' : 'عرض کامل'}
              </button>
            </div>

          </div>

          {/* Actions: Save & Reset to Default */}
          <div className="p-[14px] border-t border-[var(--border)] space-y-2 shrink-0">
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="flex-1 min-h-[38px] h-[38px] px-3.5 rounded-[14px] bg-[image:var(--cta-gradient)] hover:bg-[image:var(--cta-gradient-hover)] text-[var(--on-accent)] text-[13px] font-bold transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                <Save className="w-5 h-5" />
                <span>ذخیره تنظیمات</span>
              </button>

              <button
                type="button"
                onClick={handleResetDefaults}
                className="min-h-[38px] h-[38px] px-3.5 rounded-[14px] bg-[var(--surface-2)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text-strong)] text-[13px] font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                <span>بازنشانی به پیش‌فرض</span>
              </button>
            </div>

            <p className="text-center text-[12px] text-[var(--text-muted)]">
              در صورت بستن بدون ذخیره، تغییرات به حالت قبلی بازمی‌گردند
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
