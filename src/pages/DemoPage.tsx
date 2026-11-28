import React from 'react';
import { PageLayout } from './PageLayout';
import { ProductShowcase } from '../components/ProductShowcase';
import { useLanguage } from '../i18n/LanguageContext';

export const DemoPage: React.FC = () => {
  const { lPath } = useLanguage();

  return (
    <PageLayout pathname="/demo" fullWidthContent>
      <ProductShowcase
        isStandaloneDemoPage
        onStartTrip={() => {
          window.location.href = lPath('/?action=new_trip');
        }}
        onExploreBaggage={() => {
          window.location.href = lPath('/baggage-fee-calculator/');
        }}
        onExplorePacking={() => {
          window.location.href = lPath('/?action=new_trip');
        }}
        onOpenPricing={() => {
          window.location.href = lPath('/pricing');
        }}
      />
    </PageLayout>
  );
};
