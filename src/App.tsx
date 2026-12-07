import {useCallback, useEffect, useState} from 'react';
import {ArrowRight, Clock, RefreshCw} from 'lucide-react';
import {ApplianceCalculator} from './components/ApplianceCalculator';
import {CurrentPriceHero} from './components/CurrentPriceHero';
import {HeaderMobile} from './components/HeaderMobile';
import {InstallModalIOS} from './components/InstallModalIOS';
import {KofiBanner} from './components/KofiBanner';
import {KofiFooterButton} from './components/KofiFooterButton';
import {MobileTabBar} from './components/MobileTabBar';
import {PriceChart24h} from './components/PriceChart24h';
import {PriceList24h} from './components/PriceList24h';
import {SidebarDesktop} from './components/SidebarDesktop';
import {useKofiPrompt} from './hooks/useKofiPrompt';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {usePWAInstall} from './hooks/usePWAInstall';
import {useTheme} from './hooks/useTheme';
import {loadElectricityPrices} from './services/electricityService';
import {
  ELECTRIC_ZONES,
  type AppTab,
  type DailyPrices,
  type DataStatus,
  type DayMode,
  type ZoneId,
} from './types/electricity';
import {
  getZoneCurrentHour,
  getZoneDateISO,
  isAfterTomorrowPublishWindow,
} from './utils/formatters';

const ZONE_STORAGE_KEY = 'luz_xiviot_zone_v1';

function getInitialZone(): ZoneId {
  try {
    const saved = localStorage.getItem(ZONE_STORAGE_KEY) as ZoneId | null;
    if (saved && Object.prototype.hasOwnProperty.call(ELECTRIC_ZONES, saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'peninsula';
}

function getStatusBannerLabel(status: DataStatus, isOnline: boolean): string {
  if (isOnline && status === 'online-fresh') return 'Online · Actualizado';
  if (status === 'offline-fallback') return 'Offline · Respaldo guardado';
  return 'Offline · Últimos precios guardados';
}

export default function App() {
  const {theme, toggleTheme} = useTheme();
  const isOnline = useOnlineStatus();
  const {canShowInstallButton, showIOSGuide, setShowIOSGuide, triggerInstall} = usePWAInstall();
  const {isVisible: isKofiVisible, dismissPrompt: dismissKofi} = useKofiPrompt();

  const [zone, setZone] = useState<ZoneId>(getInitialZone);
  const [dayMode, setDayMode] = useState<DayMode>('today');
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [currentHour, setCurrentHour] = useState<number>(() => getZoneCurrentHour(getInitialZone()));
  const [prices, setPrices] = useState<DailyPrices | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [tomorrowUnavailable, setTomorrowUnavailable] = useState<boolean>(false);

  const handleZoneChange = useCallback((nextZone: ZoneId) => {
    setZone(nextZone);
    setCurrentHour(getZoneCurrentHour(nextZone));
    try {
      localStorage.setItem(ZONE_STORAGE_KEY, nextZone);
    } catch {
      // ignore storage errors
    }
  }, []);

  const fetchPrices = useCallback(async () => {
    setLoading(true);
    setTomorrowUnavailable(false);
    const targetDate = getZoneDateISO(zone, dayMode === 'tomorrow' ? 1 : 0);
    const result = await loadElectricityPrices(
      targetDate,
      zone,
      isOnline,
      dayMode === 'today',
    );

    if (!result && dayMode === 'tomorrow') {
      setTomorrowUnavailable(true);
      setPrices(null);
    } else {
      setPrices(result);
    }
    setLoading(false);
  }, [zone, dayMode, isOnline]);

  useEffect(() => {
    fetchPrices();
  }, [fetchPrices]);

  // Keep current hour synchronized when crossing the hour boundary
  useEffect(() => {
    setCurrentHour(getZoneCurrentHour(zone));
    const interval = window.setInterval(() => {
      const nextHour = getZoneCurrentHour(zone);
      setCurrentHour((prev) => (prev !== nextHour ? nextHour : prev));
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [zone]);

  // Dynamic SEO title & meta description updates
  useEffect(() => {
    const zoneLabel = ELECTRIC_ZONES[zone].label;
    const dayLabel = dayMode === 'tomorrow' ? 'mañana' : 'hoy';

    const titleByTab: Record<AppTab, string> = {
      today: `Luz by XivIoT – Precio de la luz ${dayLabel} en ${zoneLabel} (PVPC)`,
      hours: `Luz by XivIoT – Tarifas 24 horas en ${zoneLabel} (${dayLabel})`,
      calculator: `Luz by XivIoT – Calculadora de consumo eléctrico (${zoneLabel})`,
    };

    const descByTab: Record<AppTab, string> = {
      today: `Consulta el precio de la luz ${dayLabel} hora a hora (PVPC) en ${zoneLabel}. Descubre la hora más barata y ahorra con Luz by XivIoT.`,
      hours: `Listado completo de las 24 horas y gráfico PVPC en ${zoneLabel}. Identifica tramos baratos, medios y caros con Luz by XivIoT.`,
      calculator: `Calcula el coste real de tus electrodomésticos en ${zoneLabel} y encuentra la franja continua más económica con Luz by XivIoT.`,
    };

    document.title = titleByTab[activeTab];
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', descByTab[activeTab]);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', titleByTab[activeTab]);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', descByTab[activeTab]);
    }
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) {
      twTitle.setAttribute('content', titleByTab[activeTab]);
    }
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) {
      twDesc.setAttribute('content', descByTab[activeTab]);
    }
  }, [activeTab, zone, dayMode]);

  const currentStatus: DataStatus = prices?.status ?? (isOnline ? 'online-fresh' : 'offline-cached');
  const statusText = getStatusBannerLabel(currentStatus, isOnline);
  const tomorrowHintReady = isAfterTomorrowPublishWindow();

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900 dark:bg-[#0f0f0f] dark:text-neutral-100 lg:flex">
      <SidebarDesktop
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        zone={zone}
        onZoneChange={handleZoneChange}
        dayMode={dayMode}
        onDayModeChange={setDayMode}
        theme={theme}
        onToggleTheme={toggleTheme}
        status={currentStatus}
        isOnline={isOnline}
        canInstall={canShowInstallButton}
        onInstallClick={triggerInstall}
      />

      <div className="flex-1 lg:pl-80 flex flex-col min-w-0">
        <HeaderMobile
          zone={zone}
          onZoneChange={handleZoneChange}
          theme={theme}
          onToggleTheme={toggleTheme}
          status={currentStatus}
          isOnline={isOnline}
          canInstall={canShowInstallButton}
          onInstallClick={triggerInstall}
        />

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12 space-y-6">
          {/* Mobile Day Switcher + Discrete Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="lg:hidden inline-flex rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900">
              <button
                type="button"
                onClick={() => setDayMode('today')}
                className={`min-h-[44px] rounded-lg px-4 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dayMode === 'today'
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setDayMode('tomorrow')}
                className={`min-h-[44px] rounded-lg px-4 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dayMode === 'tomorrow'
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                Mañana
              </button>
            </div>

            <div className="hidden lg:block">
              <h1 className="text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
                {activeTab === 'today' && `Luz by XivIoT · Precio de la luz ${dayMode === 'tomorrow' ? 'de mañana' : 'hoy'}`}
                {activeTab === 'hours' && `Luz by XivIoT · Tarifas de las 24 horas`}
                {activeTab === 'calculator' && `Luz by XivIoT · Calculadora de consumo`}
              </h1>
            </div>

            <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{statusText}</span>
              <button
                type="button"
                onClick={fetchPrices}
                aria-label="Actualizar precios"
                title="Actualizar precios"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Mobile H1 (screen-readable + compact visual title) */}
          <h1 className="lg:hidden text-lg font-bold tracking-tight text-neutral-950 dark:text-white">
            {activeTab === 'today' && `Precio de la luz ${dayMode === 'tomorrow' ? 'mañana' : 'hoy'}`}
            {activeTab === 'hours' && `Tarifas 24 horas (${dayMode === 'tomorrow' ? 'mañana' : 'hoy'})`}
            {activeTab === 'calculator' && 'Calculadora de electrodomésticos'}
          </h1>

          {/* Loading Skeleton */}
          {loading && !prices && (
            <div className="space-y-6" aria-busy="true" aria-label="Cargando tarifas eléctricas">
              <div className="h-64 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900 animate-pulse" />
              <div className="h-72 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900 animate-pulse" />
            </div>
          )}

          {/* Tomorrow Not Published Yet State */}
          {!loading && tomorrowUnavailable && (
            <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-neutral-950 dark:text-white">
                    Los precios de mañana todavía no están publicados
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                    {tomorrowHintReady
                      ? 'Red Eléctrica está terminando de publicar las tarifas de mañana. Puedes reintentar en unos segundos o consultar la jornada de hoy.'
                      : 'Red Eléctrica publica los precios PVPC del día siguiente cada jornada a partir de las 20:15 (hora peninsular).'}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setDayMode('today')}
                      className="min-h-[44px] rounded-xl bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      Volver a Hoy
                    </button>
                    <button
                      type="button"
                      onClick={fetchPrices}
                      className="min-h-[44px] rounded-xl border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      Comprobar de nuevo
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* No data available even offline */}
          {!loading && !tomorrowUnavailable && !prices && (
            <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
              <h2 className="text-base font-bold text-neutral-950 dark:text-white">
                No se pudieron cargar los precios ahora mismo
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
                Comprueba tu conexión a internet e inténtalo de nuevo.
              </p>
              <button
                type="button"
                onClick={fetchPrices}
                className="mt-4 min-h-[44px] rounded-xl bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                Reintentar
              </button>
            </section>
          )}

          {/* Active Views */}
          {prices && (
            <>
              {activeTab === 'today' && (
                <div className="space-y-6">
                  <CurrentPriceHero
                    data={prices}
                    dayMode={dayMode}
                    currentHour={currentHour}
                  />

                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
                    <div className="xl:col-span-7 space-y-4">
                      <PriceChart24h
                        data={prices}
                        dayMode={dayMode}
                        currentHour={currentHour}
                      />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveTab('hours')}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                        >
                          <span>Ver tabla completa de 24 horas</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="hidden lg:block xl:col-span-5">
                      <ApplianceCalculator
                        data={prices}
                        dayMode={dayMode}
                        currentHour={currentHour}
                        compact
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'hours' && (
                <div className="space-y-6">
                  <PriceChart24h
                    data={prices}
                    dayMode={dayMode}
                    currentHour={currentHour}
                  />
                  <PriceList24h
                    data={prices}
                    dayMode={dayMode}
                    currentHour={currentHour}
                  />
                </div>
              )}

              {activeTab === 'calculator' && (
                <div className="space-y-6">
                  <ApplianceCalculator
                    data={prices}
                    dayMode={dayMode}
                    currentHour={currentHour}
                  />
                  <PriceChart24h
                    data={prices}
                    dayMode={dayMode}
                    currentHour={currentHour}
                  />
                </div>
              )}
            </>
          )}

          {/* Mobile Permanent Footer */}
          <footer className="lg:hidden border-t border-neutral-200 pt-5 dark:border-neutral-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Luz by XivIoT · Tarifa regulada PVPC (Red Eléctrica) · Consulta offline disponible.
            </p>
            <KofiFooterButton />
          </footer>
        </main>
      </div>

      <MobileTabBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <InstallModalIOS isOpen={showIOSGuide} onClose={() => setShowIOSGuide(false)} />

      <KofiBanner isVisible={isKofiVisible} onDismiss={dismissKofi} />
    </div>
  );
}
