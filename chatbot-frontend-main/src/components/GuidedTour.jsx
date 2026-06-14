import React, { useState, useEffect } from 'react';
import Joyride, { STATUS, ACTIONS } from 'react-joyride';
import { useAuth } from './AuthProvider';
import { Button } from "@/components/ui/button";
import { X, ArrowLeft, ArrowRight, Info, CheckCircle } from "lucide-react";

const GuidedTour = () => {
  const { user } = useAuth();
  const [run, setRun] = useState(false);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);

  const tourSteps = [
    {
      target: '.sidebar-logo',
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <Info className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Welcome to DacoidChat</h3>
              <p className="text-sm text-gray-600">Let's explore the platform</p>
            </div>
          </div>
          <p className="text-gray-700">
            We'll guide you through the key features to help you make the most of your chatbot experience.
          </p>
        </div>
      ),
      placement: 'right',
      disableBeacon: true,
    },
    {
      target: '[data-tour="chatbots"]',
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Chatbots</h3>
              <p className="text-sm text-gray-600">Create and manage your AI assistants</p>
            </div>
          </div>
          <p className="text-gray-700">
            This is where you can create, customize, and manage all your chatbots. Build powerful AI assistants without writing a single line of code.
          </p>
          <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
            <p className="text-sm text-blue-800">
              <strong>Tip:</strong> You can create multiple chatbots for different purposes and customize each one's behavior.
            </p>
          </div>
        </div>
      ),
      placement: 'right',
    },
    {
      target: '[data-tour="chat-history"]',
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Chat History</h3>
              <p className="text-sm text-gray-600">Track all conversations</p>
            </div>
          </div>
          <p className="text-gray-700">
            Access and review all conversations with your chatbots. Analyze interactions and improve your AI assistants based on real usage data.
          </p>
        </div>
      ),
      placement: 'right',
    },
    {
      target: '[data-tour="canned-messages"]',
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Canned Messages</h3>
              <p className="text-sm text-gray-600">Quick responses at your fingertips</p>
            </div>
          </div>
          <p className="text-gray-700">
            Create and manage predefined responses for your chatbots. Save time and ensure consistent communication across all your AI assistants.
          </p>
        </div>
      ),
      placement: 'right',
    },
    {
      target: '[data-tour="settings"]',
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Settings</h3>
              <p className="text-sm text-gray-600">Customize your experience</p>
            </div>
          </div>
          <p className="text-gray-700">
            Configure your account settings, manage team members, and customize your workspace preferences.
          </p>
        </div>
      ),
      placement: 'right',
    },
  ];

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenTour');
    if (!hasSeenTour && user) {
      const timer = setTimeout(() => {
        const allTargetsExist = tourSteps.every(step => {
          const element = document.querySelector(step.target);
          return element !== null;
        });

        if (allTargetsExist) {
          setSteps(tourSteps);
          setRun(true);
        }
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleJoyrideCallback = (data) => {
    const { status, type, index, action } = data;

    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      localStorage.setItem('hasSeenTour', 'true');
      setRun(false);
      setStepIndex(0);
    } else if (type === "step:after") {
      // Handle both forward and backward navigation
      if (action === ACTIONS.NEXT) {
        setStepIndex(index + 1);
      } else if (action === ACTIONS.PREV) {
        setStepIndex(index - 1);
      }
    }
  };

  const customTooltip = ({
    continuous,
    index,
    step,
    backProps,
    closeProps,
    primaryProps,
    skipProps,
    tooltipProps,
  }) => (
    <div
      {...tooltipProps}
      className="bg-white rounded-md shadow-2xl border-0 max-w-md overflow-hidden"
      style={{
        ...tooltipProps.style,
        boxShadow:
          "0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12), 0 11px 15px -7px rgba(0, 0, 0, 0.2)",
      }}
    >
      {/* Header with colored accent */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-1" />

      <div className="p-6">
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              {Array.from({ length: tourSteps.length }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                    i <= index ? "bg-blue-500" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-500 ml-2">
              {index + 1} of {tourSteps.length}
            </span>
          </div>
          <Button
            {...closeProps}
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-sm"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="mb-6">{step.content}</div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div>
            {index > 0 && (
              <Button {...backProps} variant="outline" size="sm" className="rounded-sm px-4">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            )}
          </div>

          <div className="flex space-x-2">
            <Button
              {...skipProps}
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-gray-700 rounded-sm px-4"
            >
              Skip tour
            </Button>
            <Button
              {...primaryProps}
              size="sm"
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-sm px-6 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {index === tourSteps.length - 1 ? "Get started" : "Continue"}
              {index < tourSteps.length - 1 && <ArrowRight className="w-4 h-4 ml-1" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  if (steps.length === 0) return null;

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      showProgress={false}
      showSkipButton={false}
      stepIndex={stepIndex}
      callback={handleJoyrideCallback}
      tooltipComponent={customTooltip}
      styles={{
        options: {
          primaryColor: "#3b82f6",
          zIndex: 10000,
        },
        overlay: {
          backgroundColor: "rgba(0, 0, 0, 0.5)",
        },
        spotlight: {
          borderRadius: "4px",
        },
      }}
    />
  );
};

export default GuidedTour; 