import React from 'react';
import { PageLayout } from './PageLayout';
import { CabinIntelTool } from '../components/CabinIntelTool';

export const CabinIntelPage: React.FC = () => {
  return (
    <PageLayout pathname="/cabin-intel" fullWidthContent>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <CabinIntelTool />
      </div>
    </PageLayout>
  );
};
