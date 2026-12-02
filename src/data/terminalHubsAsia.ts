import { AirportHubEntry } from './terminalHubsTypes';
import { hydrateHubs } from './terminalHubsHelpers';
import { ASIA_HUBS_PART1 } from './terminalHubsAsia_Part1';
import { ASIA_HUBS_PART2 } from './terminalHubsAsia_Part2';

export const ASIA_HUBS: AirportHubEntry[] = hydrateHubs([
  ...ASIA_HUBS_PART1,
  ...ASIA_HUBS_PART2
]);
