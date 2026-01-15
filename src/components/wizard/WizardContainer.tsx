'use client';

import { useWizard } from '@/hooks/useWizard';
import { Stepper } from './Stepper';
import { SettingsStep } from './steps/SettingsStep';
import { BrandStep } from './steps/BrandStep';
import { CharacterStep } from './steps/CharacterStep';
import { MediaStep } from './steps/MediaStep';
import { PromptStep } from './steps/PromptStep';
import { ScriptStep } from './steps/ScriptStep';
import { BrandingStep } from './steps/BrandingStep';
import { ResultStep } from './steps/ResultStep';
import { motion, AnimatePresence } from 'framer-motion';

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
      case 'media':
        return (
          <MediaStep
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
            onGoToStep={wizard.goToStep}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-white/20 selection:text-white">
      {/* Background Ambience */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background pointer-events-none" />
      
      {/* Navbar / Logo */}
      <div className="w-full p-6 md:px-12 flex justify-between items-center z-10">
        <div className="text-xl font-bold tracking-tighter">UGC.AI</div>
        {/* Optional: Add user profile or settings icon here */}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 z-10">
        <div className="w-full max-w-5xl space-y-12">
          
          <Stepper
            steps={wizard.steps}
            currentStep={wizard.currentStep}
            stepLabels={wizard.stepLabels}
          />

          <div className="relative min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={wizard.currentStep}
                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-full"
              >
                {/* Content Wrapper to ensure clean glass effect if needed, but components bring their own cards.
                    We might want to standardise the cards here or let them be.
                    The existing steps use <Card> which has bg-card. 
                    In globals.css we made bg-card dark. 
                */}
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>
        
        </div>
      </div>
    </div>
  );
}
