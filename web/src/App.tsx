import 'react-toastify/dist/ReactToastify.css';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ToastContainer } from 'react-toastify';

import { AuroraMap } from './components/AuroraMap';
import { AuroraGallery } from './components/AuroraGallery';
import { AuroraVerdict } from './components/AuroraVerdict';
import { CollapsibleSection } from './components/CollapsibleSection';
import { DataInfo } from './components/DataInfo';
import { FullscreenView } from './components/FullscreenView';
import { Header } from './components/Header';
import { HighContrastToggle } from './components/HighContrastToggle';
import { InstallPrompt } from './components/InstallPrompt';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { LocalData } from './components/LocalData';
import { MagnetometerGraph } from './components/MagnetometerGraph';
import { MinimalView } from './components/MinimalView';
import { MobileNav, DashboardSection } from './components/MobileNav';
import { ObservatoryGrid } from './components/ObservatoryGrid';
import { SightingButton } from './components/SightingButton';
import { SightingsFeed } from './components/SightingsFeed';
import { SolarWindGraph } from './components/SolarWindGraph';
import { SpaceWeather } from './components/SpaceWeather';
import { StationDisturbanceCharts } from './components/StationDisturbanceCharts';
import { ThemeToggle } from './components/ThemeToggle';
import { WebcamGrid } from './components/WebcamGrid';
import { ThemeProvider } from './context/ThemeProvider';
import { SolarActivityProvider } from './context/SolarActivityProvider';
import { useAuroraAlert } from './hooks/useAuroraAlert';
import { useTitleFlasher } from './hooks/useTitleFlasher';
import { Location } from './types';

// Konfiguraatio ja tila
const LOCATIONS: Record<string, Location> = {
  muonio: {
    id: 'muonio',
    name: 'common.loc.muonio',
    fullname: 'common.loc.muonio_full',
    mapUrl: 'https://maps.app.goo.gl/rmr9YMBuR66GCB2X8',
    image: 'https://space.fmi.fi/MIRACLE/RWC/latest_MUO.jpg',
  },
  nyrola: {
    id: 'nyrola',
    name: 'common.loc.nyrola',
    fullname: 'common.loc.nyrola_full',
    mapUrl: 'https://maps.app.goo.gl/m9AHq8wxAhJyBVUMA',
    image: 'https://space.fmi.fi/MIRACLE/RWC/latest_SIR.jpg',
  },
  hankasalmi: {
    id: 'hankasalmi',
    name: 'common.loc.hankasalmi',
    fullname: 'common.loc.hankasalmi_full',
    mapUrl: 'https://maps.app.goo.gl/sDCpGgSkcMKgDojh6',
    image: 'https://space.fmi.fi/MIRACLE/RWC/latest_SIR_AllSky.jpg',
  },
  metsahovi: {
    id: 'metsahovi',
    name: 'common.loc.metsahovi',
    fullname: 'common.loc.metsahovi_full',
    mapUrl: 'https://maps.app.goo.gl/BG3JC7uHLLcdi5C1A',
    image: 'https://space.fmi.fi/MIRACLE/RWC/latest_HOV.jpg',
  },
};

const AppContent = () => {
  const { t } = useTranslation();
  const [timestamp, setTimestamp] = useState(Date.now());
  const [mode, setMode] = useState<'default' | 'minimal' | 'fullscreen'>(() =>
    localStorage.getItem('view_mode') === 'minimal' ? 'minimal' : 'default',
  );

  const changeMode = (next: 'default' | 'minimal') => {
    localStorage.setItem('view_mode', next);
    setMode(next);
  };
  const [activeCam, setActiveCam] = useState<string | null>(null);
  const [navigationRequest, setNavigationRequest] = useState({ section: '', sequence: 0 });

  // Aurora Alert Logic
  const isHighActivity = useAuroraAlert();
  useTitleFlasher(isHighActivity, [t('common.alert_title')]);

  const navigateToSection = (section: DashboardSection) => {
    setNavigationRequest((previous) => ({ section, sequence: previous.sequence + 1 }));
    window.setTimeout(() => {
      document.getElementById(section)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 80);
  };

  // Tarkista URL-parametrit
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'minimal') {
      setMode('minimal');
    } else if (params.get('mode') === 'default') {
      changeMode('default');
    }
    const cam = params.get('cam');
    if (cam && Object.keys(LOCATIONS).includes(cam)) {
      setActiveCam(cam);
      setMode('fullscreen');
    }

    // Päivitä kuvat 5 minuutin välein (300000 ms)
    const interval = setInterval(() => {
      setTimestamp(Date.now());
    }, 300000);
    return () => {
      clearInterval(interval);
    };
  }, []);

  // Mobiili/Kioski -näkymät
  if (mode === 'fullscreen' && activeCam) {
    const loc = LOCATIONS[activeCam];

    return (
      <FullscreenView
        loc={{ ...loc, name: t(loc.name), fullname: t(loc.fullname) }}
        historyId={activeCam}
        allLocations={Object.keys(LOCATIONS)}
      />
    );
  }

  if (mode === 'minimal') {
    return (
      <div className="min-h-screen bg-[#06091e]">
        <MinimalView
          locations={LOCATIONS}
          timestamp={timestamp}
          onBack={() => {
            changeMode('default');
          }}
        />
      </div>
    );
  }

  // Oletusnäkymä (Työpöytä/Mobiili)
  return (
    <div className="neo-app min-h-screen bg-[#06091e] text-white/90 font-sans flex flex-col items-center transition-colors duration-500 pb-24 md:pb-0">
      {/* Ambient aurora background effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-aurora-teal/[0.03] rounded-full blur-[150px] animate-aurora-pulse" />
        <div
          className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-aurora-violet/[0.03] rounded-full blur-[150px] animate-aurora-pulse"
          style={{ animationDelay: '1.5s' }}
        />
      </div>

      {/* Sightings Ticker */}
      <SightingsFeed />

      {/* Top Controls Container */}
      <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            changeMode('minimal');
          }}
          className="border-2 border-white/40 px-3 py-1.5 font-mono text-xs uppercase text-white hover:bg-white hover:text-black"
        >
          {t('minimal.enter')}
        </button>
        <ThemeToggle />
        <LanguageSwitcher />
      </div>
      <div className="fixed top-6 left-4 z-50 flex items-center gap-2">
        <HighContrastToggle />
        <InstallPrompt />
      </div>
      <div className="w-full max-w-6xl p-4 md:p-8 space-y-10 md:space-y-14 relative z-10">
        <Header />
        <AuroraVerdict onNavigate={navigateToSection} />

        <CollapsibleSection
          title={t('grid.title')}
          headerColorClass="bg-aurora-blue"
          storageKey="observatory_status"
          sectionId="observatory_status"
          expandRequest={
            navigationRequest.section === 'observatory_status' ? navigationRequest.sequence : 0
          }
        >
          <ObservatoryGrid locations={LOCATIONS} timestamp={timestamp} />

          {/* International Webcams */}
          <div className="mt-8 pt-8 border-t border-white/[0.06]">
            <h3 className="text-lg font-sans font-bold uppercase mb-4 text-white/80 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-aurora-teal shadow-[0_0_8px_rgba(141,136,229,0.5)] animate-pulse" />
              {t('webcams.title')}
            </h3>
            <WebcamGrid />
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title={t('local.title')}
          headerColorClass="bg-aurora-rose"
          storageKey="local_data"
        >
          <LocalData />

          {/* Social Reporting */}
          <div className="flex justify-center mt-8 mb-4">
            <SightingButton />
          </div>
        </CollapsibleSection>
        <CollapsibleSection
          title={t('gallery.title')}
          headerColorClass="bg-aurora-teal"
          storageKey="aurora_gallery"
        >
          <AuroraGallery />
        </CollapsibleSection>
        <CollapsibleSection
          title={t('space_weather.title')}
          headerColorClass="bg-aurora-violet"
          storageKey="space_weather"
          badge={
            <span className="text-xs font-medium font-mono text-white/60 bg-white/[0.06] px-3 py-1 rounded-full border border-white/10">
              {t('common.noaa_swpc', 'NOAA SWPC')}
            </span>
          }
        >
          <SpaceWeather />
        </CollapsibleSection>

        <CollapsibleSection
          title={t('graphs.title')}
          headerColorClass="bg-aurora-cyan"
          storageKey="graphs"
          sectionId="graphs"
          expandRequest={navigationRequest.section === 'graphs' ? navigationRequest.sequence : 0}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <MagnetometerGraph />
            <SolarWindGraph />
          </div>
          <div className="mt-10">
            <StationDisturbanceCharts />
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title={t('map.title')}
          headerColorClass="bg-aurora-teal"
          storageKey="map"
          sectionId="map"
          expandRequest={navigationRequest.section === 'map' ? navigationRequest.sequence : 0}
        >
          <AuroraMap timestamp={timestamp} />
        </CollapsibleSection>

        <CollapsibleSection
          title={t('data_info.title')}
          headerColorClass="bg-white/40"
          storageKey="data_info"
        >
          <DataInfo />
        </CollapsibleSection>

        <footer className="text-center py-12 text-white/65 font-mono text-xs uppercase tracking-widest space-y-4">
          <div className="space-y-1">
            <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
            <p className="text-[10px]">
              {t('common.build_time')}: {__BUILD_TIME__}
            </p>
            <p className="text-[10px]">
              {t('footer.last_updated')}: {new Date(timestamp).toLocaleTimeString()}
            </p>
          </div>
          <div className="flex justify-center">
            <a
              href="https://github.com/Krugou/aurorawatcher"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-aurora-teal transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  clipRule="evenodd"
                />
              </svg>
              GitHub
            </a>
          </div>
        </footer>
      </div>
      <MobileNav onNavigate={navigateToSection} />
      <ToastContainer position="top-right" theme="dark" aria-label={t('common.notifications')} />
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <SolarActivityProvider>
        <AppContent />
      </SolarActivityProvider>
    </ThemeProvider>
  );
};

export default App;
