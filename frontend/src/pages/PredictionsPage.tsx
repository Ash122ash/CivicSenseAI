import React, { useState, useEffect } from 'react';
import { mlApi, RiskPredictionForecast } from '../api/mlApi';
import { LoadingState } from '../components/common/EmptyState';
import {
  BrainCircuit,
  Calendar,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

export const PredictionsPage: React.FC = () => {
  const [wardCode, setWardCode] = useState('WARD-12');
  const [issueType, setIssueType] = useState('Waterlogging');
  const [horizonDays, setHorizonDays] = useState<number>(30);
  const [forecast, setForecast] = useState<RiskPredictionForecast | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchForecast = async () => {
    setLoading(true);
    try {
      const result = await mlApi.predictWardRisk(wardCode, issueType, horizonDays);
      setForecast(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [wardCode, issueType, horizonDays]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold mb-2 border border-purple-200">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>ML Predictive Maintenance Engine</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Infrastructure Breakdown Forecasting
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Machine learning time-series models correlate seasonal meteorological precipitation with road age to anticipate civil failures before citizen complaints emerge.
        </p>
      </div>

      {/* Control Parameters Bar */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-4">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          Forecasting Query Parameters
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Municipal Ward
            </label>
            <select
              value={wardCode}
              onChange={(e) => setWardCode(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-900 font-medium"
            >
              <option value="WARD-12">Ward 12 - Tech Corridor West</option>
              <option value="WARD-01">Ward 01 - Central CBD</option>
              <option value="WARD-04">Ward 04 - Riverside Boulevard</option>
              <option value="WARD-02">Ward 02 - Metro Commercial Hub</option>
              <option value="WARD-03">Ward 03 - Greenwood Residential</option>
              <option value="WARD-05">Ward 05 - Industrial Estate North</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Defect Category
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-900 font-medium"
            >
              <option value="Waterlogging">Waterlogging & Underpass Flooding</option>
              <option value="Potholes">Pothole Cavity Development</option>
              <option value="Road Cracks">Fatigue Cracking / Sub-base Failure</option>
              <option value="Streetlights">Electrical Junction Deterioration</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Prediction Horizon
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[7, 30, 90].map((days) => (
                <button
                  key={days}
                  onClick={() => setHorizonDays(days)}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                    horizonDays === days
                      ? 'bg-civic-navy-800 text-white border-civic-navy-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Prediction Output Results */}
      {loading ? (
        <LoadingState message="Executing predictive regression model..." />
      ) : forecast ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Risk Prediction Card */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle flex flex-col justify-between text-center">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                Predicted Hazard Probability
              </span>
              <p className="text-sm font-bold text-slate-800 mt-1">
                {forecast.wardCode} • {forecast.issueType}
              </p>

              {/* Large Percentage */}
              <div className="my-6">
                <span className="text-5xl font-black text-red-600 font-mono tracking-tight">
                  {(forecast.riskProbability * 100).toFixed(0)}%
                </span>
                <span className="block mt-2 font-bold text-xs uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 py-1 px-3 rounded-full inline-block">
                  {forecast.riskLevel} VULNERABILITY
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 border-t border-slate-100 pt-3">
              Forecasting window: next <strong>{forecast.horizonDays} days</strong> based on weather telemetry & structural fatigue models.
            </p>
          </div>

          {/* Contributing Risk Factors */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Key Contributing Factors</h3>
              <p className="text-xs text-slate-500">Decomposition of risk drivers from feature vectors</p>
            </div>

            <div className="space-y-3">
              {forecast.contributingFactors.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-800 mb-1">
                    <span>{item.factor}</span>
                    <span className="font-mono text-red-600 font-bold">{item.risk_delta}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-mono">
                    Model Confidence: {item.confidence}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Preventative Recommendations */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-4 flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">Preventative Maintenance Actions</h3>
                <p className="text-xs text-slate-500">Recommended interventions to avert infrastructure failure</p>
              </div>

              <div className="space-y-3 mt-4">
                {forecast.preventiveRecommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-civic-teal-600 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={() => alert('Preventative work order package created and added to Dispatch Queue!')}
                className="w-full py-2.5 px-4 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>Generate Preventative Work Order</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
