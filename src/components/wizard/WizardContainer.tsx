'use client';

import { useWizard } from '@/hooks/useWizard';
import { Stepper } from './Stepper';
import { SettingsStep } from './steps/SettingsStep';
import { BrandStep } from './steps/BrandStep';
import { CharacterStep } from './steps/CharacterStep';
import { PromptStep } from './steps/PromptStep';
import { ScriptStep } from './steps/ScriptStep';
import { BrandingStep } from './steps/BrandingStep';
import { ResultStep } from './steps/ResultStep';

export function WizardContainer() {
  const wizard = useWizard();

  const renderStep = () => {
    switch (wizard.currentStep) {
      case 'settings':
        return <SettingsStep onNext={wizard.goToNext} />;
      case 'brand':
        return (
          <BrandStep
            onNext={wizard.goToNext}
            onPrevious={wizard.goToPrevious}
          />
        );
      case 'character':
        return (
          <CharacterStep
            onNext={wizard.goToNext}
            onPrevious={wizard.goToPrevious}
          />
        );
      case 'prompt':
        return (
          <PromptStep
            onNext={wizard.goToNext}
            onPrevious={wizard.goToPrevious}
          />
        );
      case 'script':
        return (
          <ScriptStep
            onNext={wizard.goToNext}
            onPrevious={wizard.goToPrevious}
          />
        );
      case 'branding':
        return (
          <BrandingStep
            onNext={wizard.goToNext}
            onPrevious={wizard.goToPrevious}
          />
        );
      case 'result':
        return (
          <ResultStep
            onNewProject={() => wizard.resetToStep('brand')}
            onPrevious={wizard.goToPrevious}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold text-center mb-8">
          UGC Video Generator
        </h1>
        <Stepper
          steps={wizard.steps}
          currentStep={wizard.currentStep}
          stepLabels={wizard.stepLabels}
        />
        <div className="mt-8">{renderStep()}</div>
      </div>
    </div>
  );
}
