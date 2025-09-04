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
    // Defensive check to ensure we have valid config and theme
    if (!config || !config.theme) {
      return;
    }
    
    const root = document.documentElement;
    if (!root) {
      return;
    }
    
    // Set CSS variables for theming
    if (config.theme.primary) {
      root.style.setProperty('--primary', config.theme.primary);
      root.style.setProperty('--forest', config.theme.primary);
    }
    
    if (config.theme.accent) {
      root.style.setProperty('--accent', config.theme.accent);
      root.style.setProperty('--leaf', config.theme.accent);
    }
    
    return () => {
      // Reset to default theme when component unmounts
      if (config !== defaultConfig && defaultConfig.theme) {
        if (defaultConfig.theme.primary) {
          root.style.setProperty('--primary', defaultConfig.theme.primary);
          root.style.setProperty('--forest', defaultConfig.theme.primary);
        }
        if (defaultConfig.theme.accent) {
          root.style.setProperty('--accent', defaultConfig.theme.accent);
          root.style.setProperty('--leaf', defaultConfig.theme.accent);
        }
      }
    };
  }, [config]);
  
  return config;
}