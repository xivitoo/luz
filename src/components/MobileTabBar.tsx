import React from 'react';
import {BarChart3, Calculator, Zap} from 'lucide-react';
import type {AppTab} from '../types/electricity';

interface MobileTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const TABS: Array<{id: AppTab; label: string; icon: React.FC<{className?: string}>}> = [
  {id: 'today', label: 'Hoy', icon: Zap},
  {id: 'hours', label: '24 horas', icon: BarChart3},
  {id: 'calculator', label: 'Calculadora', icon: Calculator},
];

export const MobileTabBar: React.FC<MobileTabBarProps> = ({activeTab, onSelectTab}) => {
  return (
    <nav
      aria-label="Navegación principal móvil"
      className="tab-bar-mobile lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200 bg-white/95 backdrop-blur-md pb-safe dark:border-neutral-800 dark:bg-neutral-950/95"
    >
      <div className="grid grid-cols-3 h-14">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active
                  ? 'text-neutral-950 dark:text-white font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
              <span className="text-[11px] leading-none whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
