import React from 'react';
import { PageLayout } from './PageLayout';
import { CashOrCardTool } from '../components/CashOrCardTool';

export const CashOrCardPage: React.FC = () => {
  return (
    <PageLayout pathname="/cash-or-card" fullWidthContent>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <CashOrCardTool />
      </div>
    </PageLayout>
  );
};
