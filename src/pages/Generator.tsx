import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { CheckCircle, Circle, Clock, Zap, ArrowRight, ArrowLeft } from 'lucide-react';
import { allAccounts } from '../data/mockData';
import { AlertType, KitGenerationStep } from '../types';

const GENERATION_STEPS: KitGenerationStep[] = [
  {
    id: 'step-1',
    name: 'Analyzing account data',
    description: 'Processing customer health metrics, usage patterns, and historical data',
    status: 'pending',
    progress: 0
  },
  {
    id: 'step-2',
    name: 'Identifying best responses',
    description: 'Matching trigger type with optimal response strategies',
    status: 'pending',
    progress: 0
  },
  {
    id: 'step-3',
    name: 'Generating email campaigns',
    description: 'Creating personalized email sequences with dynamic content',
    status: 'pending',
    progress: 0
  },
  {
    id: 'step-4',
    name: 'Creating presentation materials',
    description: 'Building slides, battle cards, and supporting documents',
    status: 'pending',
    progress: 0
  },
  {
    id: 'step-5',
    name: 'Finalizing response kit',
    description: 'Compiling all components and preparing for deployment',
    status: 'pending',
    progress: 0
  }
];

export const Generator: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTrigger, setSelectedTrigger] = useState<AlertType>('churn_risk');
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [selectedComponents, setSelectedComponents] = useState<string[]>(['emails', 'tasks', 'brief']);
  const [generationSteps, setGenerationSteps] = useState(GENERATION_STEPS);

  const triggerOptions = [
    { value: 'churn_risk', label: 'Churn Risk', description: 'Customer showing signs of potential churn' },
    { value: 'deal_stuck', label: 'Deal Stuck', description: 'Sales opportunity stalled in pipeline' },
    { value: 'competitor_threat', label: 'Competitor Threat', description: 'Customer evaluating alternatives' },
    { value: 'expansion_opportunity', label: 'Expansion Opportunity', description: 'Upsell/cross-sell potential identified' }
  ];

  const componentOptions = [
    { id: 'emails', label: 'Email Campaigns', description: 'Personalized email sequences' },
    { id: 'presentation', label: 'Presentations', description: 'Slide decks and materials' },
    { id: 'offers', label: 'Special Offers', description: 'Discounts and incentives' },
    { id: 'tasks', label: 'Action Items', description: 'Follow-up tasks and reminders' },
    { id: 'battleCards', label: 'Battle Cards', description: 'Competitive analysis' },
    { id: 'brief', label: 'Executive Brief', description: 'Summary and recommendations' }
  ];

  const handleComponentToggle = (componentId: string) => {
    setSelectedComponents(prev =>
      prev.includes(componentId)
        ? prev.filter(id => id !== componentId)
        : [...prev, componentId]
    );
  };

  const handleGenerate = async () => {
    if (currentStep !== 4) return;

    setIsGenerating(true);
    setCurrentStep(5);

    // Simulate generation process
    for (let i = 0; i < generationSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1500));

      setGenerationSteps(prev => prev.map((step, index) => ({
        ...step,
        status: index === i ? 'in_progress' : index < i ? 'completed' : 'pending',
        progress: index === i ? 100 : index < i ? 100 : 0
      })));
    }

    // Mark all as completed
    setGenerationSteps(prev => prev.map(step => ({
      ...step,
      status: 'completed',
      progress: 100
    })));

    setIsGenerating(false);
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
    else if (currentStep === 4) handleGenerate();
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return true; // Always have a trigger selected
      case 2: return selectedAccount !== '';
      case 3: return selectedComponents.length > 0;
      default: return true;
    }
  };

  if (currentStep === 5) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Generating Response Kit
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            AI is creating your personalized response materials...
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8">
            <div className="space-y-6">
              {generationSteps.map((step, index) => (
                <div key={step.id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {step.status === 'completed' ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : step.status === 'in_progress' ? (
                      <div className="animate-spin h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full"></div>
                    ) : (
                      <Circle className="h-6 w-6 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {step.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {step.description}
                    </p>
                    {step.status === 'in_progress' && (
                      <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-primary-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${step.progress}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {!isGenerating && (
                <div className="text-center mt-8">
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Response Kit Generated!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Your complete response package is ready for review and deployment.
                  </p>
                  <div className="flex space-x-4 justify-center">
                    <Button>
                      Review Kit
                    </Button>
                    <Button variant="secondary">
                      Deploy Now
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Response Kit Generator
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Create automated response packages in minutes with AI-powered content generation.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex justify-center">
        <div className="flex items-center space-x-4">
          {[1, 2, 3, 4].map((step) => (
            <React.Fragment key={step}>
              <div className={`flex items-center justify-center w-8 h-8 rounded-full font-medium text-sm ${
                step <= currentStep
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
                {step}
              </div>
              {step < 4 && (
                <div className={`w-12 h-0.5 ${
                  step < currentStep ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
                }`}></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>
            {currentStep === 1 && 'Step 1: Select Trigger Type'}
            {currentStep === 2 && 'Step 2: Choose Account'}
            {currentStep === 3 && 'Step 3: Customize Components'}
            {currentStep === 4 && 'Step 4: Review & Generate'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Step 1: Trigger Type */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                What type of business trigger are you responding to?
              </p>
              <div className="grid grid-cols-1 gap-4">
                {triggerOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-start space-x-3 p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedTrigger === option.value
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="trigger"
                      value={option.value}
                      checked={selectedTrigger === option.value}
                      onChange={(e) => setSelectedTrigger(e.target.value as AlertType)}
                      className="mt-1"
                    />
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {option.label}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {option.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Account Selection */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Select the account you want to create a response kit for:
              </p>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="input-field w-full"
              >
                <option value="">Choose an account...</option>
                {allAccounts.slice(0, 20).map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} - ${account.mrr.toLocaleString()} MRR (Health: {account.healthScore})
                  </option>
                ))}
              </select>
              {selectedAccount && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  {(() => {
                    const account = allAccounts.find(a => a.id === selectedAccount);
                    return account ? (
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                          {account.name}
                        </h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">MRR:</span>
                            <span className="ml-2 font-medium">${account.mrr.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">Health Score:</span>
                            <span className="ml-2 font-medium">{account.healthScore}/100</span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">Industry:</span>
                            <span className="ml-2 font-medium">{account.industry}</span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">CSM:</span>
                            <span className="ml-2 font-medium">{account.csm}</span>
                          </div>
                        </div>
                      </div>
                    ) : null;
                  })()}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Component Selection */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Choose which components to include in your response kit:
              </p>
              <div className="grid grid-cols-1 gap-4">
                {componentOptions.map((component) => (
                  <label
                    key={component.id}
                    className={`flex items-start space-x-3 p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedComponents.includes(component.id)
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedComponents.includes(component.id)}
                      onChange={() => handleComponentToggle(component.id)}
                      className="mt-1"
                    />
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {component.label}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {component.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Review your configuration and generate the response kit:
              </p>

              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-700">
                  <span className="font-medium text-gray-900 dark:text-white">Trigger Type</span>
                  <Badge variant="info">{triggerOptions.find(t => t.value === selectedTrigger)?.label}</Badge>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-700">
                  <span className="font-medium text-gray-900 dark:text-white">Account</span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {allAccounts.find(a => a.id === selectedAccount)?.name}
                  </span>
                </div>

                <div className="py-3">
                  <span className="font-medium text-gray-900 dark:text-white mb-2 block">Components</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedComponents.map(componentId => {
                      const component = componentOptions.find(c => c.id === componentId);
                      return (
                        <Badge key={componentId} variant="default">
                          {component?.label}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">
                      Estimated Time Savings
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      This kit will save approximately <strong>6-8 hours</strong> of manual work compared to creating these materials from scratch.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <Button
              variant="secondary"
              onClick={prevStep}
              disabled={currentStep === 1}
              icon={<ArrowLeft className="h-4 w-4" />}
            >
              Previous
            </Button>

            <Button
              onClick={nextStep}
              disabled={!canProceed()}
              icon={currentStep === 4 ? <Zap className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              iconPosition="right"
            >
              {currentStep === 4 ? 'Generate Kit' : 'Next'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};