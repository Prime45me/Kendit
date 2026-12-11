/**
 * Centralized configuration for the temporary Kendits V2 Christmas seasonal experience.
 * Set `enabled` to `false` to disable all seasonal decorations across the entire site.
 */
export interface SeasonalConfig {
  enabled: boolean;
  christmasLights: boolean;
  snowfall: boolean;
  fireworks: boolean;
  santaHat: boolean;
  santaLoader: boolean;
}

export const seasonalConfig: SeasonalConfig = {
  enabled: true,
  christmasLights: true,
  snowfall: true,
  fireworks: true,
  santaHat: true,
  santaLoader: true,
};

export type SeasonalFeature = Exclude<keyof SeasonalConfig, "enabled">;

export function isSeasonalFeatureEnabled(feature: SeasonalFeature): boolean {
  return seasonalConfig.enabled && seasonalConfig[feature];
}
