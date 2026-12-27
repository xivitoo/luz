import {useCallback, useEffect, useState} from 'react';
import {AlertCircle, ArrowRight, Clock, Download, RefreshCw, Wifi, WifiOff} from 'lucide-react';
import {ApplianceCalculator} from './components/ApplianceCalculator';
import {BackToSuiteLink} from './components/BackToSuiteLink';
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
  ZONE_LIST,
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
  const isFreshOnline = isOnline && currentStatus === 'online-fresh';
  const statusText = getStatusBannerLabel(currentStatus, isOnline);
  const tomorrowHintReady = isAfterTomorrowPublishWindow();

  return (
    <div id="top" className="min-h-dvh bg-[var(--md-surface)] text-[var(--md-on-surface)] lg:flex">
      <SidebarDesktop
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        canInstall={canShowInstallButton}
        onInstallClick={triggerInstall}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <HeaderMobile theme={theme} onToggleTheme={toggleTheme} />

        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-12 space-y-5">
          {/* Desktop / Tablet Top Workspace Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--md-on-surface)] truncate">
                  {activeTab === 'today' &&
                    `Precio de la luz ${dayMode === 'tomorrow' ? 'de mañana' : 'hoy'}`}
                  {activeTab === 'hours' &&
                    `Tarifas 24 horas (${dayMode === 'tomorrow' ? 'mañana' : 'hoy'})`}
                  {activeTab === 'calculator' && 'Calculadora de electrodomésticos'}
                </h1>
              </div>

              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--md-on-surface-variant)]">
                <span className="font-medium text-[var(--md-on-surface)]">Luz by XivIoT</span>
                <span aria-hidden="true">·</span>
                <span
                  className="inline-flex items-center gap-1 font-medium"
                  style={{color: isFreshOnline ? 'var(--md-success)' : 'var(--md-warning)'}}
                >
                  {isFreshOnline ? (
                    <Wifi width={13} height={13} className="h-[13px] w-[13px]" aria-hidden="true" />
                  ) : (
                    <WifiOff width={13} height={13} className="h-[13px] w-[13px]" aria-hidden="true" />
                  )}
                  {statusText}
                </span>
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <BackToSuiteLink />
            </div>
          </div>

          {/* Adaptive Controls Toolbar (single horizontal native-scroll strip on mobile) */}
          <div className="native-scroll flex items-center gap-2 overflow-x-auto pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            {/* Segmented Day Selector */}
            <div
              role="group"
              aria-label="Seleccionar jornada"
              className="inline-flex shrink-0 rounded-full border border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container-high)] p-1"
            >
              <button
                type="button"
                onClick={() => setDayMode('today')}
                className={`md-transition min-h-[40px] rounded-full px-4 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer ${
                  dayMode === 'today'
                    ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                    : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setDayMode('tomorrow')}
                className={`md-transition min-h-[40px] rounded-full px-4 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer ${
                  dayMode === 'tomorrow'
                    ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                    : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                Mañana
              </button>
            </div>

            {/* Zone Selector */}
            <div className="shrink-0">
              <label htmlFor="zone-select" className="sr-only">
                Zona eléctrica
              </label>
              <select
                id="zone-select"
                value={zone}
                onChange={(e) => handleZoneChange(e.target.value as ZoneId)}
                className="md-transition min-h-[44px] rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] px-4 pr-8 text-xs font-semibold text-[var(--md-on-surface)] focus:border-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/25 cursor-pointer"
              >
                {ZONE_LIST.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Refresh Action */}
            <button
              type="button"
              onClick={fetchPrices}
              aria-label="Actualizar precios"
              title="Actualizar precios"
              className="md-transition h-11 w-11 inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
            >
              <RefreshCw
                width={16}
                height={16}
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>

            {/* Mobile Install PWA action button */}
            {canShowInstallButton && (
              <button
                type="button"
                onClick={triggerInstall}
                className="lg:hidden md-transition min-h-[44px] inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--md-primary)] px-4 text-xs font-semibold text-[var(--md-on-primary)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] whitespace-nowrap cursor-pointer"
              >
                <Download width={15} height={15} className="h-[15px] w-[15px]" aria-hidden="true" />
                <span>Instalar</span>
              </button>
            )}
          </div>

          {/* Loading Skeleton */}
          {loading && !prices && (
            <div className="space-y-5" aria-busy="true" aria-label="Cargando tarifas eléctricas">
              <div className="h-64 rounded-[28px] border border-[var(--md-outline-variant)]/35 bg-[var(--md-surface-container-low)] p-6 animate-pulse" />
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="xl:col-span-7 h-72 rounded-[24px] border border-[var(--md-outline-variant)]/35 bg-[var(--md-surface-container-low)] p-6 animate-pulse" />
                <div className="xl:col-span-5 h-72 rounded-[24px] border border-[var(--md-outline-variant)]/35 bg-[var(--md-surface-container-low)] p-6 animate-pulse" />
              </div>
            </div>
          )}

          {/* Tomorrow Not Published Yet State */}
          {!loading && tomorrowUnavailable && (
            <section className="rounded-[24px] border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-warning-container)] text-[var(--md-on-warning-container)]">
                  <Clock width={20} height={20} className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[var(--md-on-surface)]">
                    Los precios de mañana todavía no están publicados
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--md-on-surface-variant)]">
                    {tomorrowHintReady
                      ? 'Red Eléctrica está terminando de publicar las tarifas de mañana. Puedes reintentar en unos segundos o consultar la jornada de hoy.'
                      : 'Red Eléctrica publica los precios PVPC del día siguiente cada jornada a partir de las 20:15 (hora peninsular).'}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDayMode('today')}
                      className="md-transition min-h-[44px] rounded-full bg-[var(--md-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--md-on-primary)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
                    >
                      Volver a Hoy
                    </button>
                    <button
                      type="button"
                      onClick={fetchPrices}
                      className="md-transition min-h-[44px] rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] px-5 py-2.5 text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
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
            <section className="rounded-[24px] border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-error-container)] text-[var(--md-on-error-container)]">
                  <AlertCircle width={20} height={20} className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[var(--md-on-surface)]">
                    No se pudieron cargar los precios ahora mismo
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--md-on-surface-variant)]">
                    Comprueba tu conexión a internet e inténtalo de nuevo.
                  </p>
                  <button
                    type="button"
                    onClick={fetchPrices}
                    className="md-transition mt-4 min-h-[44px] rounded-full bg-[var(--md-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--md-on-primary)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
                  >
                    Reintentar
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Active Views */}
          {prices && (
            <>
              {activeTab === 'today' && (
                <div className="space-y-5">
                  <CurrentPriceHero
                    data={prices}
                    dayMode={dayMode}
                    currentHour={currentHour}
                  />

                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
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
                          className="md-transition min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] px-5 py-2 text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
                        >
                          <span>Ver tabla de 24 horas</span>
                          <ArrowRight width={15} height={15} className="h-[15px] w-[15px]" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="hidden md:block xl:col-span-5">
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
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
                  <div className="xl:col-span-7">
                    <PriceChart24h
                      data={prices}
                      dayMode={dayMode}
                      currentHour={currentHour}
                    />
                  </div>
                  <div className="xl:col-span-5">
                    <PriceList24h
                      data={prices}
                      dayMode={dayMode}
                      currentHour={currentHour}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'calculator' && (
                <div className="space-y-5">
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

          {/* Footer (permanent subtle footer with Ko-fi link) */}
          <footer className="border-t border-[var(--md-outline-variant)]/40 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--md-on-surface-variant)]">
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
