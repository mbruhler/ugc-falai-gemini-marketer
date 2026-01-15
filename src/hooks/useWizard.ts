'use client';

import { useState, useCallback } from 'react';
import { WizardStep } from '@/types';

const WIZARD_STEPS: WizardStep[] = [
  'settings',
  'brand',
  'character',
  'media',
  'prompt',
  'script',
  'branding',
  'result',
];

const STEP_LABELS: Record<WizardStep, string> = {
  settings: 'Ustawienia',
  brand: 'Marka',
  character: 'Postać',
  media: 'Media',
  prompt: 'Prompt',
  script: 'Scenariusz',
  branding: 'Branding',
  result: 'Wideo',
};

export function useWizard(initialStep: WizardStep = 'settings') {
  const [currentStep, setCurrentStep] = useState<WizardStep>(initialStep);

  const currentStepIndex = WIZARD_STEPS.indexOf(currentStep);

  const goToStep = useCallback((step: WizardStep) => {
    setCurrentStep(step);
  }, []);

  const goToNext = useCallback(() => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < WIZARD_STEPS.length) {
      setCurrentStep(WIZARD_STEPS[nextIndex]);
    }
  }, [currentStepIndex]);

  const goToPrevious = useCallback(() => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(WIZARD_STEPS[prevIndex]);
    }
  }, [currentStepIndex]);

  const canGoNext = currentStepIndex < WIZARD_STEPS.length - 1;
  const canGoPrevious = currentStepIndex > 0;
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === WIZARD_STEPS.length - 1;

  const resetToStep = useCallback((step: WizardStep = 'brand') => {
    setCurrentStep(step);
  }, []);

  return {
    currentStep,
    currentStepIndex,
    steps: WIZARD_STEPS,
    stepLabels: STEP_LABELS,
    goToStep,
    goToNext,
    goToPrevious,
    canGoNext,
    canGoPrevious,
    isFirstStep,
    isLastStep,
    resetToStep,
  };
}
