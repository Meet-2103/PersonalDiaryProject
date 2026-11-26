import React from 'react';

export type MobilePane = 'archive' | 'journal' | 'ai';

interface MobilePaneTabsProps {
  activePane: MobilePane;
  onSelectPane: (pane: MobilePane) => void;
}

const TABS: { id: MobilePane; label: string }[] = [
  { id: 'archive', label: 'Archive' },
  { id: 'journal', label: 'Journal' },
  { id: 'ai', label: 'AI Memory' },
];

export const MobilePaneTabs: React.FC<MobilePaneTabsProps> = ({
  activePane,
  onSelectPane,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Workspace panes"
      className="lg:hidden sticky top-0 z-20 grid grid-cols-3 bg-[#E7E0D3] border-b border-[#D8CFC0]"
    >
      {TABS.map((tab) => {
        const isActive = activePane === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectPane(tab.id)}
            className={`chronicle-focus min-h-[44px] px-2 py-2 text-[14px] font-semibold transition-colors cursor-pointer border-b-2 ${
              isActive
                ? 'border-[#8C3B2B] text-[#8C3B2B] bg-[#FBF8F1]'
                : 'border-transparent text-[#6C6257] hover:text-[#231F1A]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
