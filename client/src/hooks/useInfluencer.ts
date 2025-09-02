import { useLocation } from "wouter";
import { InfluencerConfig, influencerConfigs, defaultConfig } from "@/influencers/influencerConfig";
import { useEffect } from "react";

export function useInfluencer(): InfluencerConfig {
  const [location] = useLocation();
  
  // Check if current path starts with an influencer route
  const influencerKey = Object.keys(influencerConfigs).find(key => 
    location.startsWith(`/${key}`)
  );
  
  const config = influencerKey ? influencerConfigs[influencerKey] : defaultConfig;
  
  // Apply theme CSS variables when config changes
  useEffect(() => {
    const root = document.documentElement;
    
    // Set CSS variables for theming
    root.style.setProperty('--primary', config.theme.primary);
    root.style.setProperty('--accent', config.theme.accent);
    
    // Also set forest and leaf colors for consistency with existing styling
    root.style.setProperty('--forest', config.theme.primary);
    root.style.setProperty('--leaf', config.theme.accent);
    
    return () => {
      // Reset to default theme when component unmounts
      if (config !== defaultConfig) {
        root.style.setProperty('--primary', defaultConfig.theme.primary);
        root.style.setProperty('--accent', defaultConfig.theme.accent);
        root.style.setProperty('--forest', defaultConfig.theme.primary);
        root.style.setProperty('--leaf', defaultConfig.theme.accent);
      }
    };
  }, [config]);
  
  return config;
}