import React from 'react';
import {BarChart3, Calculator, Zap} from 'lucide-react';
import type {AppTab} from '../types/electricity';

interface MobileTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const TABS: Array<{
  id: AppTab;
  label: string;
  icon: React.FC<{width?: number; height?: number; className?: string}>;
}> = [
  {id: 'today', label: 'Hoy', icon: Zap},
  {id: 'hours', label: '24 horas', icon: BarChart3},
  {id: 'calculator', label: 'Calculadora', icon: Calculator},
];

export const MobileTabBar: React.FC<MobileTabBarProps> = ({activeTab, onSelectTab}) => {
  return (
    <nav
      aria-label="Navegación principal móvil"
      style={{backgroundColor: 'var(--md-bar-glass)'}}
      className="tab-bar-mobile lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--md-outline-variant)]/45 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-[72px] max-w-lg mx-auto px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className="md-transition min-h-[44px] flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-primary)] rounded-2xl cursor-pointer"
            >
              <span
                className={`md-transition inline-flex h-8 w-16 items-center justify-center rounded-full ${
                  active
                    ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : 'text-[var(--md-on-surface-variant)]'
                }`}
              >
                <Icon width={20} height={20} className="h-5 w-5" aria-hidden="true" />
              </span>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  active
                    ? 'font-semibold text-[var(--md-on-surface)]'
                    : 'font-medium text-[var(--md-on-surface-variant)]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
