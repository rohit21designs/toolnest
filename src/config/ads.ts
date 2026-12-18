export interface AdSlotConfig {
  enabled: boolean;
  providerLabel: string;
  slots: {
    homeMid: string;
    toolBottom: string;
    directoryBottom: string;
  };
}

/**
 * Monetization preparation configuration.
 * Set `enabled: true` and supply verified ad unit IDs when ready to activate ad placements.
 * Placements are intentionally positioned outside primary tool controls so they never obstruct workflows.
 */
export const ADS_CONFIG: AdSlotConfig = {
  enabled: false,
  providerLabel: 'Sponsored',
  slots: {
    homeMid: 'toolnest-home-mid',
    toolBottom: 'toolnest-tool-bottom',
    directoryBottom: 'toolnest-directory-bottom',
  },
};
