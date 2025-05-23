import { useEffect, useState } from "react";
import { Tabs as ShadcnTabs, TabsList as ShadcnTabsList, TabsTrigger as ShadcnTabsTrigger } from "@/components/ui/tabs";

// Types for the component
interface Tab {
  value: string;
  label: string;
}

interface CommonTabsProps {
  tabs: Tab[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  storeValueInLocalStorage?: boolean;
  localStorageKey?: string;
}

const animationStyles = {
  __html: `
    /* Tab content transition animations */
    .tab-content {
      transition: all 0.4s ease;
      opacity: 0;
      transform: translateX(50px);
      position: absolute;
      pointer-events: none;
      right: 0;
    }
    
    .tab-content.active {
      opacity: 1;
      transform: translateX(0);
      position: relative;
      pointer-events: auto;
    }

    /* Active tab indicator animation */
    .tabs-list-container {
      position: relative;
      width: 100%;
    }
    
    .tabs-list {
      position: relative;
      overflow: hidden;
      padding: 4px !important;
    }
    
    .tab-indicator {
      position: absolute;
      height: calc(100% - 8px);
      z-index: 1;
      border-radius: 0.375rem;
      background: linear-gradient(to right, #8b5cf6, #e879f9);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    }
    
    /* Force white text for active tab */
    .tabs-list [data-state="active"] {
      color: white !important;
    }
  `,
};

export function CommonTabs({
  tabs,
  value,
  onValueChange,
  className = "",
  storeValueInLocalStorage = false,
  localStorageKey = "activeTab"
}: CommonTabsProps) {
  // Add state for tab indicator position
  const [tabIndicatorStyle, setTabIndicatorStyle] = useState({
    left: '4px',
    width: 'calc(100% / ' + tabs.length + ' - 8px)'
  });
  
  // Update the tab indicator position when tab changes
  useEffect(() => {
    const tabIndex = tabs.findIndex(tab => tab.value === value);
    if (tabIndex !== -1) {
      const tabWidth = 100 / tabs.length;
      setTabIndicatorStyle({
        left: `calc(${tabIndex * tabWidth}% + 4px)`,
        width: `calc(${tabWidth}% - 8px)`
      });
    }
  }, [value, tabs]);

  const handleValueChange = (newValue: string) => {
    onValueChange(newValue);
    if (storeValueInLocalStorage) {
      localStorage.setItem(localStorageKey, newValue);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={animationStyles} />
      <ShadcnTabs
        value={value}
        onValueChange={handleValueChange}
        className={className}
      >
        <div className="tabs-list-container">
          <ShadcnTabsList className="tabs-list flex h-10 gap-2 w-full bg-white/80 backdrop-blur-sm shadow-sm border border-gray-100 rounded-xl">
            <div 
              className="tab-indicator"
              style={tabIndicatorStyle}
            ></div>
            {tabs.map((tab) => (
              <ShadcnTabsTrigger
                key={tab.value}
                value={tab.value}
                className="relative z-10 w-full py-1.5 text-sm font-medium transition-all text-gray-600 data-[state=active]:text-white hover:text-purple-600 data-[state=active]:hover:text-white data-[state=active]:bg-transparent data-[state=active]:shadow-none"
              >
                {tab.label}
              </ShadcnTabsTrigger>
            ))}
          </ShadcnTabsList>
        </div>
      </ShadcnTabs>
    </>
  );
}

// Helper component for tab content
interface TabContentProps {
  value: string;
  activeValue: string;
  children: React.ReactNode;
}

export function TabContent({ value, activeValue, children }: TabContentProps) {
  return (
    <div className={`tab-content ${value === activeValue ? "active" : ""}`}>
      {children}
    </div>
  );
} 