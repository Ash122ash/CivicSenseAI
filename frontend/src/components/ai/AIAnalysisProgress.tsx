import React from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

interface AIAnalysisProgressProps {
  currentStep: number; // 1 to 5
  statusLabel?: string;
}

export const AIAnalysisProgress: React.FC<AIAnalysisProgressProps> = ({ currentStep, statusLabel }) => {
  const steps = [
    { title: 'Image Validation & Normalization', desc: 'Verifying magic bytes, sharpness, and dimensions' },
    { title: 'ONNX Computer Vision Inference', desc: 'Running category-specific YOLOv8 / YOLO11 detector' },
    { title: 'Physical Severity & Footprint', desc: 'Computing detected defect area and confidence bands' },
    { title: 'Domain Rules & Risk Assessment', desc: 'Applying false-positive guards and corridor weighting' },
    { title: 'Ticket Sync & Dispatch Readiness', desc: 'Persisting annotated evidence and SLA priority' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
        <div>
          <h4 className="text-sm font-bold text-slate-900 tracking-tight">
            AI Verification Pipeline
          </h4>
          <p className="text-xs text-slate-500">
            {statusLabel || 'Executing ONNX vision model & domain verification rules'}
          </p>
        </div>
        <span className="text-xs font-mono font-semibold px-2.5 py-1 bg-civic-navy-50 text-civic-navy-700 rounded-md border border-civic-navy-100">
          Stage {Math.min(currentStep, 5)} of 5
        </span>
      </div>

      <div className="space-y-4">
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isDone = currentStep > stepNum;
          const isCurrent = currentStep === stepNum;

          return (
            <div key={idx} className="flex items-start gap-3">
              <div className="mt-0.5">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : isCurrent ? (
                  <Loader2 className="w-5 h-5 text-civic-navy-700 animate-spin" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300" />
                )}
              </div>
              <div className="flex-1">
                <p
                  className={`text-xs font-semibold ${
                    isDone
                      ? 'text-slate-800'
                      : isCurrent
                      ? 'text-civic-navy-800 font-bold'
                      : 'text-slate-400'
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-[11px] text-slate-500">{step.desc}</p>
              </div>
              <div>
                {isDone && (
                  <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                    COMPLETED
                  </span>
                )}
                {isCurrent && (
                  <span className="text-[10px] font-medium text-civic-navy-700 bg-civic-navy-50 px-2 py-0.5 rounded border border-civic-navy-100 animate-pulse">
                    PROCESSING
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
