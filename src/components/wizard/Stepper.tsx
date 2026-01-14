'use client';

import { WizardStep } from '@/types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface StepperProps {
  steps: WizardStep[];
  currentStep: WizardStep;
  stepLabels: Record<WizardStep, string>;
}

export function Stepper({ steps, currentStep, stepLabels }: StepperProps) {
  const currentIndex = steps.indexOf(currentStep);
  const progress = ((currentIndex + 1) / steps.length) * 100;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-1">
            Krok {currentIndex + 1} z {steps.length}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            {stepLabels[currentStep]}
          </h2>
        </div>
        
        {/* Desktop Step List */}
        <div className="hidden md:flex items-center gap-4 text-sm font-medium">
          {steps.map((step, index) => {
            const isActive = index === currentIndex;
            const isPast = index < currentIndex;
            
            return (
              <div key={step} className="flex items-center gap-2">
                <span
                  className={cn(
                    "transition-colors duration-300",
                    isActive ? "text-white" : isPast ? "text-white/60" : "text-white/20"
                  )}
                >
                  {index + 1}. {stepLabels[step]}
                </span>
                {index < steps.length - 1 && (
                  <span className="text-white/10">/</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-white"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}
