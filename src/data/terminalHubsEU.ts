import { AirportHubEntry } from './terminalHubsTypes';
import { hydrateHubs } from './terminalHubsHelpers';
import { EUROPE_HUBS_PART1 } from './terminalHubsEU_Part1';
import { EUROPE_HUBS_PART2 } from './terminalHubsEU_Part2';

export const EUROPE_HUBS: AirportHubEntry[] = hydrateHubs([
  ...EUROPE_HUBS_PART1,
  ...EUROPE_HUBS_PART2
]);
