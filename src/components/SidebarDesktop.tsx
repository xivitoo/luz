import React from 'react';
import {BarChart3, Calculator, Download, Moon, Sun, Zap} from 'lucide-react';
import type {AppTab} from '../types/electricity';
import type {ThemeMode} from '../hooks/useTheme';
import {BackToSuiteLink} from './BackToSuiteLink';
import {BrandLogo} from './BrandLogo';
import {KOFI_URL} from './KofiFooterButton';
import {KofiIcon} from './KofiIcon';

interface SidebarDesktopProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  canInstall: boolean;
  onInstallClick: () => void;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.FC<{width?: number; height?: number; className?: string}>;
}> = [
  {id: 'today', label: 'Hoy', icon: Zap},
  {id: 'hours', label: '24 horas', icon: BarChart3},
  {id: 'calculator', label: 'Calcular', icon: Calculator},
];

export const SidebarDesktop: React.FC<SidebarDesktopProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  canInstall,
  onInstallClick,
}) => {
  return (
    <aside className="hidden lg:flex lg:w-[88px] lg:shrink-0 lg:flex-col lg:items-center lg:justify-between sticky top-0 h-dvh border-r border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] py-5 px-2 z-30">
      {/* Top: Brand Logo */}
      <div className="flex flex-col items-center gap-6 w-full">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('today');
          }}
          title="Luz by XivIoT"
          aria-label="Luz by XivIoT — Inicio"
          className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]"
        >
          <BrandLogo size="md" />
        </a>

        {/* Centered Navigation Destinations */}
        <nav aria-label="Navegación principal" className="flex flex-col items-center gap-3 w-full">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className="md-transition group flex w-full flex-col items-center gap-1 py-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
              >
                <span
                  className={`md-transition inline-flex h-8 w-14 items-center justify-center rounded-full ${
                    active
                      ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                      : 'text-[var(--md-on-surface-variant)] group-hover:bg-[var(--md-surface-container-highest)]'
                  }`}
                >
                  <Icon width={20} height={20} className="h-5 w-5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[11px] leading-tight whitespace-nowrap ${
                    active
                      ? 'font-semibold text-[var(--md-on-surface)]'
                      : 'font-medium text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utilities */}
      <div className="flex flex-col items-center gap-2 w-full">
        {canInstall && (
          <button
            type="button"
            onClick={onInstallClick}
            title="Instalar Luz by XivIoT"
            aria-label="Instalar Luz by XivIoT"
            className="md-transition h-11 w-11 inline-flex items-center justify-center rounded-full bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
          >
            <Download width={18} height={18} className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        )}

        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          title="Donación en Ko-fi"
          aria-label="Donación en Ko-fi"
          className="md-transition h-11 w-11 inline-flex items-center justify-center rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]"
        >
          <KofiIcon size={18} className="h-[18px] w-[18px]" />
        </a>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          className="md-transition h-11 w-11 inline-flex items-center justify-center rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun width={18} height={18} className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Moon width={18} height={18} className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>

        <BackToSuiteLink iconOnly />
      </div>
    </aside>
  );
};
