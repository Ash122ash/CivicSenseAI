import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { mlApi, MLAnalyzeResponse } from '../api/mlApi';
import { IncidentCategory } from '../types/incident';
import { AIAnalysisProgress } from '../components/ai/AIAnalysisProgress';
import { SeverityBadge } from '../components/common/SeverityBadge';
import {
  Upload,
  Camera,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Layers,
  FileCheck,
} from 'lucide-react';

const SAMPLE_PHOTOS: { label: string; url: string; category: IncidentCategory }[] = [
  {
    label: 'Road Pothole (Critical Cavity)',
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800',
    category: 'POTHOLE',
  },
  {
    label: 'Monsoon Waterlogging Underpass',
    url: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=800',
    category: 'WATERLOGGING',
  },
  {
    label: 'Overflowing Municipal Garbage Bin',
    url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800',
    category: 'OVERFLOWING_BIN',
  },
  {
    label: 'Damaged Streetlight Fixture',
    url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800',
    category: 'BROKEN_STREETLIGHT',
  },
];

export const ReportIssuePage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1); // 1: Photo, 2: Location, 3: Details, 4: AI Analysis, 5: Submitted

  // Form State
  const [imageUrl, setImageUrl] = useState<string>(SAMPLE_PHOTOS[0].url);
  const [category, setCategory] = useState<IncidentCategory>('POTHOLE');
  const [autoDetect, setAutoDetect] = useState(true);
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [address, setAddress] = useState('4th Cross, MG Road');
  const [landmark, setLandmark] = useState('Near Metro Station Pillar #142');
  const [wardCode, setWardCode] = useState('WARD-12');
  const [title, setTitle] = useState('Deep Cavity on Arterial Right Lane');
  const [description, setDescription] = useState(
    'Large road defect causing passenger vehicles to abruptly swerve into opposite oncoming lane. Needs immediate compaction.'
  );

  // ML Analysis State
  const [analysisStep, setAnalysisStep] = useState<number>(1);
  const [mlResult, setMlResult] = useState<MLAnalyzeResponse | null>(null);
  const [createdIncidentId, setCreatedIncidentId] = useState<string>('');

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
          setAddress(`Geo-Coordinates: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        },
        () => {
          // Fallback to default
          setLatitude(12.9716);
          setLongitude(77.5946);
        }
      );
    }
  };

  const handleRunAiAnalysisAndSubmit = async () => {
    setStep(4);
    setAnalysisStep(1);

    // Progression through the 5 AI pipeline stages
    await new Promise((r) => setTimeout(r, 600));
    setAnalysisStep(2);
    await new Promise((r) => setTimeout(r, 700));
    setAnalysisStep(3);
    await new Promise((r) => setTimeout(r, 600));
    setAnalysisStep(4);
    await new Promise((r) => setTimeout(r, 600));
    setAnalysisStep(5);

    const mlOutput = await mlApi.analyzeImageSimulation(autoDetect ? undefined : category);
    setMlResult(mlOutput);

    // Submit incident to Backend
    const submitted = await incidentApi.createIncident({
      title: title || `${mlOutput.category} Detected via Computer Vision`,
      description,
      category: mlOutput.category,
      latitude,
      longitude,
      address,
      landmark,
      wardCode,
      imageUrl,
    });

    setCreatedIncidentId(submitted.id);
    await new Promise((r) => setTimeout(r, 400));
    setStep(5);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Title & Step Tracker */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Report Civic Infrastructure Issue
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Upload photo and location. Our AI vision system classifies severity and dispatches municipal work crews.
        </p>

        {/* Progress Breadcrumbs */}
        <div className="mt-5 grid grid-cols-5 gap-2 text-center text-xs">
          {['1. Media Upload', '2. Geolocation', '3. Issue Details', '4. AI Pipeline', '5. Verified Ticket'].map(
            (label, idx) => {
              const current = idx + 1;
              const isActive = step === current;
              const isDone = step > current;

              return (
                <div
                  key={idx}
                  className={`py-2 px-1 rounded-lg border text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'bg-civic-navy-800 text-white border-civic-navy-900 shadow-xs'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-400 border-slate-200'
                  }`}
                >
                  {label}
                </div>
              );
            }
          )}
        </div>
      </div>

      {/* STEP 1: Upload Photo */}
      {step === 1 && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Step 1: Defect Photography</h3>
            <p className="text-xs text-slate-500">
              Provide a clear image of the road or urban infrastructure problem.
            </p>
          </div>

          {/* Active Preview */}
          <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative group">
            <img
              src={imageUrl}
              alt="Issue preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-white text-xs font-semibold px-3 py-1.5 rounded-lg bg-black/60">
                Selected for AI Diagnostics
              </span>
            </div>
          </div>

          {/* Preset Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select or Upload Sample Demonstration Media:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SAMPLE_PHOTOS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setImageUrl(sample.url);
                    setCategory(sample.category);
                    if (sample.category === 'POTHOLE') {
                      setTitle('Deep Cavity on Arterial Right Lane');
                    } else if (sample.category === 'WATERLOGGING') {
                      setTitle('Severe Monsoon Inundation Blocking Underpass');
                    } else if (sample.category === 'OVERFLOWING_BIN') {
                      setTitle('Municipal Dumpster Spilling across Footpath');
                    } else {
                      setTitle('Damaged Streetlight with Exposed Wiring');
                    }
                  }}
                  className={`p-2 rounded-lg border text-left text-xs transition-all ${
                    imageUrl === sample.url
                      ? 'border-civic-navy-700 bg-civic-navy-50 font-semibold text-civic-navy-900'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <p className="truncate font-medium">{sample.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Custom URL Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Custom Image URL (optional):
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
              placeholder="https://..."
            />
          </div>

          <div className="flex justify-end pt-3">
            <button
              onClick={() => setStep(2)}
              className="px-5 py-2.5 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-2 transition-colors"
            >
              <span>Next: Set Location</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Location */}
      {step === 2 && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Step 2: Geographic Telemetry</h3>
              <p className="text-xs text-slate-500">
                Identify the exact municipal ward and street coordinates.
              </p>
            </div>
            <button
              onClick={handleUseLocation}
              className="px-3 py-1.5 bg-civic-teal-50 border border-civic-teal-200 text-civic-teal-800 text-xs font-semibold rounded-lg hover:bg-civic-teal-100 flex items-center gap-1.5 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Use Current GPS</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Street / Intersection Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Prominent Landmark
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Municipal Ward Code
              </label>
              <select
                value={wardCode}
                onChange={(e) => setWardCode(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700 bg-white"
              >
                <option value="WARD-12">Ward 12 - Tech Corridor West</option>
                <option value="WARD-01">Ward 01 - Central CBD</option>
                <option value="WARD-04">Ward 04 - Riverside Boulevard</option>
                <option value="WARD-02">Ward 02 - Metro Commercial Hub</option>
                <option value="WARD-03">Ward 03 - Greenwood Residential</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={latitude}
                  onChange={(e) => setLatitude(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={longitude}
                  onChange={(e) => setLongitude(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-3">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-5 py-2.5 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-2"
            >
              <span>Next: Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Details */}
      {step === 3 && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Step 3: Tell Us More</h3>
            <p className="text-xs text-slate-500">
              Provide context to assist field engineers and automated ML classification.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Summary Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Observation
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    AI Vision Auto-Classification
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Allow YOLOv8 computer vision model to infer defect type & physical dimensions automatically
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={autoDetect}
                  onChange={(e) => setAutoDetect(e.target.checked)}
                  className="w-4 h-4 text-civic-navy-800 rounded"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-3">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={handleRunAiAnalysisAndSubmit}
              className="px-6 py-2.5 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-xs font-bold rounded-lg shadow-elevated flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Run AI Diagnostics & Submit</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: AI Analysis Pipeline Processing */}
      {step === 4 && (
        <div className="space-y-4">
          <AIAnalysisProgress currentStep={analysisStep} />
        </div>
      )}

      {/* STEP 5: Report Submitted Confirmation */}
      {step === 5 && mlResult && (
        <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-elevated text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 bg-slate-100 text-slate-700 rounded-md">
              Ticket ID: {createdIncidentId}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-3">
              Incident Analyzed & Logged
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              YOLOv8 detected the issue, XGBoost scored risk at {mlResult.riskScore}/100, and an emergency SLA was dispatched to municipal field crews.
            </p>
          </div>

          {/* Diagnostic Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Classified Issue</p>
              <p className="text-sm font-bold text-slate-900 mt-1">{mlResult.category}</p>
              <p className="text-[11px] text-slate-500">Confidence: {(mlResult.confidence * 100).toFixed(1)}%</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Assessed Severity</p>
              <div className="mt-1">
                <SeverityBadge level={mlResult.severityLevel} score={mlResult.severityScore} size="sm" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Numerical Score: {mlResult.severityScore}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Dispatch SLA</p>
              <p className="text-sm font-bold text-civic-navy-700 mt-1">{mlResult.slaHours} Hours</p>
              <p className="text-[11px] text-slate-500">Priority Score: {mlResult.priorityScore}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/incidents/${createdIncidentId}`}
              className="px-5 py-2.5 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-2"
            >
              <span>View Deep Incident Telemetry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => {
                setStep(1);
                setAnalysisStep(1);
              }}
              className="px-4 py-2.5 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
            >
              Report Another Problem
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
