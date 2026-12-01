import React from 'react';
import { Trip } from '../types/travel';
import { TerminalMapsTool } from './TerminalMapsTool';

interface TerminalHubMapsAdvisorProps {
  trip: Trip;
}

export const TerminalHubMapsAdvisor: React.FC<TerminalHubMapsAdvisorProps> = ({ trip }) => {
  return (
    <TerminalMapsTool
      tripOrigin={trip.originCity}
      tripDestination={trip.destinationCity}
      travelType={trip.travelType}
    />
  );
};
