import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { CmsProvider } from './context/CmsContext';
import { RouterProvider, useRouter } from './hooks/useRouter';
import { MultilingualPreloader } from './components/MultilingualPreloader';
import { CursorGlow } from './components/CursorGlow';
import { Navbar } from './components/Navbar';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesIndexPage, ServiceDetailPage } from './pages/ServicesPages';
import { WorkIndexPage, ProjectDetailPage } from './pages/WorkPages';
import {
  PricingPage,
  AssetsPage,
  ContactPage,
  LegalPage,
} from './pages/PricingAndAssetsPages';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const { path } = useRouter();
  const [selectedServiceForContact, setSelectedServiceForContact] = useState('');
  const [showPreloader, setShowPreloader] = useState<boolean>(
    () => window.location.pathname !== '/admin'
  );

  const handlePreloaderComplete = () => {
    setShowPreloader(false);
  };

  const renderPage = () => {
    if (path === '/' || path === '') {
      return (
        <HomePage
          onSelectPlanService={setSelectedServiceForContact}
          selectedServiceForContact={selectedServiceForContact}
        />
      );
    }
    if (path === '/about') return <AboutPage />;
    if (path === '/services') return <ServicesIndexPage />;
    if (path.startsWith('/services/')) {
      const slug = path.replace('/services/', '').split('/')[0];
      return (
        <ServiceDetailPage
          slug={slug}
          onInquireService={setSelectedServiceForContact}
        />
      );
    }
    if (path === '/work') return <WorkIndexPage />;
    if (path.startsWith('/work/')) {
      const slug = path.replace('/work/', '').split('/')[0];
      return (
        <ProjectDetailPage
          slug={slug}
          onInquireCategory={setSelectedServiceForContact}
        />
      );
    }
    if (path === '/pricing') {
      return <PricingPage onSelectPlan={setSelectedServiceForContact} />;
    }
    if (path === '/assets') return <AssetsPage />;
    if (path === '/contact') {
      return <ContactPage initialService={selectedServiceForContact} />;
    }
    if (path === '/privacy-policy') return <LegalPage type="privacy" />;
    if (path === '/terms-and-conditions') return <LegalPage type="terms" />;
    if (path === '/admin') return <AdminPage />;

    return (
      <HomePage
        onSelectPlanService={setSelectedServiceForContact}
        selectedServiceForContact={selectedServiceForContact}
      />
    );
  };

  const isAdminRoute = path === '/admin';

  return (
    <div className="min-h-screen bg-[#080808] text-white relative">
      {showPreloader && !isAdminRoute && (
        <MultilingualPreloader onComplete={handlePreloaderComplete} />
      )}

      <CursorGlow />
      <Navbar />

      <AnimatePresence mode="wait">
        <motion.main
          key={path}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          {renderPage()}
        </motion.main>
      </AnimatePresence>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppButton />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CmsProvider>
        <RouterProvider>
          <AppShell />
        </RouterProvider>
      </CmsProvider>
    </AuthProvider>
  );
}
