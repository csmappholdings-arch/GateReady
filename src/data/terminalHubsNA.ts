import { AirportHubEntry } from './terminalHubsTypes';
import { hydrateHubs } from './terminalHubsHelpers';
import { NORTH_AMERICA_HUBS_PART1 } from './terminalHubsNA_Part1';
import { NORTH_AMERICA_HUBS_PART2 } from './terminalHubsNA_Part2';

export const NORTH_AMERICA_HUBS: AirportHubEntry[] = hydrateHubs([
  ...NORTH_AMERICA_HUBS_PART1,
  ...NORTH_AMERICA_HUBS_PART2
]);
