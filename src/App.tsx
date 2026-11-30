import React from 'react';
import { motion } from 'motion/react';
import { DashboardProvider, useAuth, useLayoutSettings } from './context/DashboardContext';
import { HeaderBar } from './components/HeaderBar';
import { MainDashboardCard } from './components/MainDashboardCard';
import { PracticeLoginCards } from './components/PracticeLoginCards';
import { Footer } from './components/Footer';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { ModalContainer } from './components/modals/ModalContainer';
import { StudentChatbot } from './components/chat/StudentChatbot';

const DashboardContent: React.FC = React.memo(() => {
  const { isCompactFrame } = useLayoutSettings();

  return (
    <div className="min-h-[var(--vvh,100dvh)] bg-[image:var(--bg-page-login)] text-[var(--text)] flex flex-col justify-between font-['Vazirmatn',sans-serif] selection:bg-[var(--accent)] selection:text-white relative overflow-hidden">
      
      {/* Floating Animated Background Ambient Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 isolate [contain:strict] [transform:translateZ(0)]">
        {/* Blob 1: Top Right */}
        <motion.div
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -top-16 -right-16 sm:right-10 w-[450px] h-[450px] sm:w-[550px] sm:h-[550px] pointer-events-none will-change-[transform,opacity] [transform:translateZ(0)]"
        >
          <div className="w-full h-full bg-[image:var(--ambient-blob-1)] rounded-full blur-[130px] [transform:translateZ(0)]" />
        </motion.div>

        {/* Blob 2: Bottom Left */}
        <motion.div
          animate={{
            y: [0, 35, 0],
            x: [0, -25, 0],
            scale: [1, 1.15, 1],
            opacity: [0.18, 0.28, 0.18],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
          className="absolute bottom-10 -left-20 sm:left-10 w-[400px] h-[400px] sm:w-[500px] sm:h-[500px] pointer-events-none will-change-[transform,opacity] [transform:translateZ(0)]"
        >
          <div className="w-full h-full bg-[image:var(--ambient-blob-2)] rounded-full blur-[140px] [transform:translateZ(0)]" />
        </motion.div>

        {/* Subtle center glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--ambient-blob-center)] rounded-full blur-[160px] pointer-events-none [transform:translateZ(0)]" />
      </div>

      {/* Fixed Backdrop Blur Layer (decoupled from scroll so backdrop-blur-xl is never invalidated on scroll) */}
      <div
        aria-hidden="true"
        className={`fixed inset-y-0 left-0 right-0 mx-auto w-full pointer-events-none z-[1] backdrop-blur-xl transition-all duration-300 [transform:translateZ(0)] [contain:strict] ${
          isCompactFrame ? 'mobile-frame-width' : 'max-w-none'
        }`}
      />

      {/* Main Layout Container */}
      <div className={`w-full transition-all duration-300 flex flex-col min-h-[var(--vvh,100dvh)] relative z-10 ${
        isCompactFrame 
          ? 'mobile-frame-width mobile-frame-shell mx-auto border-x border-[var(--border)] shadow-2xl bg-[image:var(--bg-page-login-overlay-compact)]' 
          : 'max-w-none bg-[image:var(--bg-page-login-overlay)]'
      }`}>

        {/* Top Header Bar */}
        <HeaderBar />

        {/* Main Body with clean vertically centered layout */}
        <main className={`flex-1 flex flex-col justify-start sm:justify-center items-center w-full mx-auto ${
          isCompactFrame ? 'p-[12px]' : 'max-w-[1100px] px-3 sm:px-5 pt-[10vh] sm:pt-4 pb-2 sm:pb-3'
        }`}>
          {/* Main Dashboard Card (Optional / Empty) */}
          <MainDashboardCard />

          {/* Practice Login Cards (Horizontal row, SSO on Right, Student Login on Left) */}
          <PracticeLoginCards />

          {/* Bottom Footer Text */}
          <Footer />
        </main>
      </div>

      {/* Interactive Modals & Drawers */}
      <ModalContainer />
    </div>
  );
});

const MainAppRouter: React.FC = React.memo(() => {
  const { currentPage } = useAuth();

  if (currentPage === 'dashboard') {
    return (
      <>
        <StudentDashboardPage />
        {/* Interactive Modals & Drawers */}
        <ModalContainer />
        {/* Global Floating Gemini Chatbot */}
        <StudentChatbot />
      </>
    );
  }

  return (
    <>
      <DashboardContent />
      {/* Global Floating Gemini Chatbot */}
      <StudentChatbot />
    </>
  );
});

export default function App() {
  React.useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        setTimeout(() => {
          target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 280);
      }
    };
    window.addEventListener('focusin', handleFocusIn);
    return () => window.removeEventListener('focusin', handleFocusIn);
  }, []);

  return (
    <DashboardProvider>
      <MainAppRouter />
    </DashboardProvider>
  );
}
