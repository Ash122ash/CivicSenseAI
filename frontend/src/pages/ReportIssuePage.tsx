import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { uploadMediaFile, validateImageFile } from '../api/mediaApi';
import { Incident, IncidentCategory } from '../types/incident';
import { AIAnalysisProgress } from '../components/ai/AIAnalysisProgress';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { LiveCameraModal } from '../components/common/LiveCameraModal';
import { useAuth } from '../context/AuthContext';
import {
  Upload,
  Camera,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  RefreshCw,
  Trash2,
  Search,
  Check,
  AlertTriangle,
  Loader2,
  Navigation,
  Crosshair,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom marker pin icon for Leaflet map to avoid broken default asset URLs
const createPinIcon = (color: string = '#1E3A8A') => {
  return L.divIcon({
    html: `
      <div style="transform: translate(-14px, -28px);">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="${color}" stroke="#FFFFFF" stroke-width="1.5">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
        </svg>
      </div>
    `,
    className: 'custom-leaflet-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
};

// Map click handler helper component
function LocationMarker({
  position,
  setPosition,
}: {
  position: [number, number];
  setPosition: (pos: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return <Marker position={position} icon={createPinIcon('#DC2626')} />;
}

// Map center synchronizer
function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

const CATEGORY_OPTIONS: {
  category: IncidentCategory;
  label: string;
  defaultTitle: string;
  desc: string;
}[] = [
  {
    category: 'POTHOLE',
    label: 'Road Potholes',
    defaultTitle: 'Pothole on Main Road Transit Lane',
    desc: 'Cavities, craters, asphalt cracks, and road depressions',
  },
  {
    category: 'DAMAGED_ROAD',
    label: 'Broken Roads & Footpaths',
    defaultTitle: 'Damaged Road Surface and Cracked Pedestrian Footpath',
    desc: 'Disintegrated pavement, missing curb stones, and walkway hazards',
  },
  {
    category: 'WATERLOGGING',
    label: 'Waterlogging & Drainage Problems',
    defaultTitle: 'Stormwater Accumulation and Clogged Drain',
    desc: 'Inundation, overflowing stormwater drains, and stagnant water',
  },
  {
    category: 'OVERFLOWING_BIN',
    label: 'Overflowing Garbage Bins',
    defaultTitle: 'Municipal Waste Container Overflowing into Street',
    desc: 'Uncollected refuse, dumpster overflow, and public litter piles',
  },
  {
    category: 'BROKEN_STREETLIGHT',
    label: 'Damaged Streetlights',
    defaultTitle: 'Non-Functional Streetlight Fixture with Exposed Wiring',
    desc: 'Dark road corridor, broken lamp pole, or hazardous wiring',
  },
  {
    category: 'WATER_PIPELINE_LEAKAGE',
    label: 'Water Pipeline Leakage',
    defaultTitle: 'Pressurized Municipal Water Supply Pipe Breach',
    desc: 'Sub-surface pipe burst, potable water waste, and road flooding',
  },
  {
    category: 'OTHER',
    label: 'Other Civic Infrastructure Issues',
    defaultTitle: 'Civic Infrastructure Defect Requiring Municipal Inspection',
    desc: 'Encroachments, damaged public signs, and civic amenities',
  },
];

export const ReportIssuePage: React.FC = () => {
  const { user } = useAuth();
  // Workflow Step: 1 = Report Photo, 2 = Issue Details, 3 = AI Analysis, 4 = Verified Ticket
  const [step, setStep] = useState<number>(1);

  // File & Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // GPS Device State
  const [deviceLatitude, setDeviceLatitude] = useState<number | null>(null);
  const [deviceLongitude, setDeviceLongitude] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<
    'idle' | 'detecting' | 'success' | 'denied' | 'timeout' | 'unavailable' | 'error'
  >('idle');
  const [gpsAddress, setGpsAddress] = useState<string>('');

  // Manual / Different Location State
  const [isDifferentLocation, setIsDifferentLocation] = useState<boolean>(false);
  const [manualAddress, setManualAddress] = useState<string>('');
  const [manualLandmark, setManualLandmark] = useState<string>('');
  const [manualCoords, setManualCoords] = useState<[number, number]>([23.2599, 77.4126]); // Default center (Bhopal)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchingLocation, setIsSearchingLocation] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<{ lat: number; lon: number; display_name: string }[]>([]);

  // Issue Details State
  const [category, setCategory] = useState<IncidentCategory>('POTHOLE');
  const [title, setTitle] = useState<string>('Pothole on Main Road Transit Lane');
  const [description, setDescription] = useState<string>('');
  const [wardCode, setWardCode] = useState<string>('WARD-12');

  // AI Pipeline & Submission State
  const [analysisStep, setAnalysisStep] = useState<number>(1);
  const [analysisStatusLabel, setAnalysisStatusLabel] = useState<string>('Submitting photo to backend...');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [verifiedIncident, setVerifiedIncident] = useState<Incident | null>(null);

  // Trigger Automatic GPS on Mount
  useEffect(() => {
    requestDeviceLocation();
  }, []);

  // Request Device Location
  const requestDeviceLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('unavailable');
      return;
    }

    setGpsStatus('detecting');
    setFileError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setDeviceLatitude(lat);
        setDeviceLongitude(lon);
        setGpsStatus('success');
        setManualCoords([lat, lon]);

        // Attempt Reverse Geocoding via Nominatim
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
            { headers: { 'Accept-Language': 'en' } }
          );
          if (resp.ok) {
            const data = await resp.json();
            if (data && data.display_name) {
              setGpsAddress(data.display_name);
              return;
            }
          }
        } catch {
          // Ignore network failure for geocoding
        }
        setGpsAddress(`Latitude: ${lat.toFixed(5)}, Longitude: ${lon.toFixed(5)}`);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('denied');
        } else if (err.code === err.TIMEOUT) {
          setGpsStatus('timeout');
        } else {
          setGpsStatus('unavailable');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  // Handle Photo Selection (From Camera or Gallery)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError(null);
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setFileError(validation.error || 'Invalid file');
      if (e.target) e.target.value = '';
      return;
    }

    setSelectedFile(file);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    // If GPS is not yet detected, trigger GPS detection automatically upon selecting photo
    if (gpsStatus === 'idle' || gpsStatus === 'unavailable') {
      requestDeviceLocation();
    }

    // Upload immediately to backend
    await uploadSelectedFile(file);
  };

  // Open live camera / webcam viewfinder
  const handleOpenLiveCamera = () => {
    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      setIsCameraModalOpen(true);
    } else {
      cameraInputRef.current?.click();
    }
  };

  // Handle capture from live camera viewfinder
  const handleLiveCameraCapture = async (file: File) => {
    setIsCameraModalOpen(false);
    setFileError(null);
    setSelectedFile(file);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    if (gpsStatus === 'idle' || gpsStatus === 'unavailable') {
      requestDeviceLocation();
    }

    await uploadSelectedFile(file);
  };

  // Upload Photo to Backend
  const uploadSelectedFile = async (file: File) => {
    setIsUploading(true);
    setFileError(null);
    try {
      const serverUrl = await uploadMediaFile(file);
      setUploadedImageUrl(serverUrl);
    } catch (err: any) {
      console.warn('Backend image upload error:', err);
      // Fallback: use a safe data URL representation or local preview if backend is temporarily disconnected
      setUploadedImageUrl(URL.createObjectURL(file));
      setFileError(`Notice: Could not sync image to backend storage (${err.message || 'Network error'}). Image retained locally.`);
    } finally {
      setIsUploading(false);
    }
  };

  // Remove Selected Photo
  const handleRemovePhoto = () => {
    setSelectedFile(null);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setUploadedImageUrl('');
    setFileError(null);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  // Search Address for Manual Location
  const handleSearchAddress = async () => {
    if (!searchQuery.trim()) return;
    setIsSearchingLocation(true);
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          searchQuery
        )}&limit=4`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (resp.ok) {
        const results = await resp.json();
        setSearchResults(results);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearchingLocation(false);
    }
  };

  const handleSelectSearchResult = (res: { lat: number; lon: number; display_name: string }) => {
    const lat = Number(res.lat);
    const lon = Number(res.lon);
    setManualCoords([lat, lon]);
    setManualAddress(res.display_name);
    setSearchResults([]);
    setSearchQuery('');
  };

  // Compute Reported Issue Location Coordinates and Address
  const getReportedLocation = () => {
    if (isDifferentLocation) {
      return {
        lat: manualCoords[0],
        lon: manualCoords[1],
        address: manualAddress.trim() || `Location near ${manualCoords[0].toFixed(5)}, ${manualCoords[1].toFixed(5)}`,
        landmark: manualLandmark.trim(),
        isDifferent: true,
      };
    }

    const lat = deviceLatitude !== null ? deviceLatitude : 23.2599;
    const lon = deviceLongitude !== null ? deviceLongitude : 77.4126;
    return {
      lat,
      lon,
      address: gpsAddress || `GPS Coordinates: ${lat.toFixed(5)}, ${lon.toFixed(5)}`,
      landmark: 'Automatic GPS Fix',
      isDifferent: false,
    };
  };

  // Validate Step 1 Before Proceeding
  const canProceedFromStep1 = () => {
    if (!previewUrl) return false;
    if (isUploading) return false;
    if (!isDifferentLocation && gpsStatus !== 'success' && deviceLatitude === null) {
      return false;
    }
    return true;
  };

  // Run Real Async AI Pipeline and Poll Status
  const handleRunAiAnalysisAndSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    setStep(3);
    setAnalysisStep(1);
    setAnalysisStatusLabel('Submitting photo & coordinates to CivicSense backend...');

    try {
      const loc = getReportedLocation();

      const created = await incidentApi.createIncident({
        title: title.trim() || `${category.replace(/_/g, ' ')} Incident`,
        description: description.trim() || `Citizen reported ${category.toLowerCase().replace(/_/g, ' ')} defect via upload.`,
        category,
        latitude: loc.lat,
        longitude: loc.lon,
        address: loc.address,
        landmark: loc.landmark,
        wardCode,
        imageUrl: uploadedImageUrl || previewUrl || '',
        reporterEmail: user?.email || 'citizen@example.com',
        deviceLatitude: deviceLatitude !== null ? deviceLatitude : loc.lat,
        deviceLongitude: deviceLongitude !== null ? deviceLongitude : loc.lon,
        isDifferentLocation: loc.isDifferent,
      });

      setAnalysisStep(2);
      setAnalysisStatusLabel(`Ticket ${created.id} queued — running ONNX computer vision model...`);

      // Poll real backend AI status (up to ~15s)
      let finalIncident = created;
      for (let attempt = 0; attempt < 12; attempt++) {
        await new Promise((r) => setTimeout(r, 1250));
        const st = await incidentApi.pollAiStatus(created.id);
        const proc = st.aiProcessingStatus;

        if (proc === 'QUEUED') {
          setAnalysisStep(2);
          setAnalysisStatusLabel('Queued in AI verification worker...');
        } else if (proc === 'PROCESSING') {
          setAnalysisStep(Math.min(4, 3 + Math.floor(attempt / 2)));
          setAnalysisStatusLabel('Executing ONNX detection, sharpness check & domain rules...');
        } else if (proc === 'COMPLETED' || proc === 'NEEDS_REVIEW' || proc === 'FAILED') {
          setAnalysisStep(5);
          setAnalysisStatusLabel('Verification finalized — loading diagnostics...');
          finalIncident = await incidentApi.getIncidentById(created.id);
          break;
        }
      }

      setVerifiedIncident(finalIncident);
      setStep(4);
    } catch (err: any) {
      console.error('Submission failed:', err);
      setSubmitError(err.message || 'Failed to submit incident to municipal server');
      setStep(2);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset entire workflow to report another issue
  const handleResetWorkflow = () => {
    handleRemovePhoto();
    setStep(1);
    setAnalysisStep(1);
    setVerifiedIncident(null);
    setIsDifferentLocation(false);
    setManualAddress('');
    setManualLandmark('');
    setDescription('');
    setSubmitError(null);
    setFileError(null);
    requestDeviceLocation();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Page Header & 4-Stage Progress Tracker */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Civic Issue Reporting System
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Capture or upload an urban defect. CivicSense AI automatically acquires GPS coordinates, runs deep diagnostics, and dispatches municipal work crews.
        </p>

        {/* 4-Stage Progress Indicator */}
        <div className="mt-5 grid grid-cols-4 gap-2 text-center text-xs">
          {[
            { num: 1, label: '1. Report Photo' },
            { num: 2, label: '2. Issue Details' },
            { num: 3, label: '3. AI Analysis' },
            { num: 4, label: '4. Verified Ticket' },
          ].map((item) => {
            const isActive = step === item.num;
            const isDone = step > item.num;

            return (
              <div
                key={item.num}
                className={`py-2 px-1 rounded-lg border text-[11px] font-semibold transition-all ${
                  isActive
                    ? 'bg-civic-navy-800 text-white border-civic-navy-900 shadow-xs'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-white text-slate-400 border-slate-200'
                }`}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Submission Error Alert */}
      {submitError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 1: REPORT PHOTO (CAPTURE / UPLOAD & AUTOMATIC GPS)                   */}
      {/* ========================================================================= */}
      {step === 1 && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Step 1: Report a Civic Issue</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Capture a photo of the problem using your camera or upload an existing photo from your gallery.
            </p>
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* File Error Alert */}
          {fileError && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-amber-800 text-xs">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
              <div className="flex-1">
                <p className="font-semibold">{fileError}</p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Allowed formats: JPEG, PNG, WEBP, GIF. Maximum size: 10 MB.
                </p>
              </div>
            </div>
          )}

          {/* Photo Capture / Upload Buttons (When no photo or replacing) */}
          {!previewUrl ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option A: Take Photo */}
              <button
                type="button"
                onClick={handleOpenLiveCamera}
                className="group relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-civic-navy-700 rounded-xl bg-slate-50/50 hover:bg-civic-navy-50/30 transition-all text-center cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-civic-navy-100 text-civic-navy-800 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Camera className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Option A: Take Photo</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                  Open device camera to photograph the live pothole, leak, or defect
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-civic-navy-800 bg-white border border-slate-200 px-2.5 py-1 rounded-md shadow-2xs">
                  <Camera className="w-3 h-3" />
                  <span>Open Camera</span>
                </span>
              </button>

              {/* Option B: Upload from Gallery */}
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="group relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-civic-navy-700 rounded-xl bg-slate-50/50 hover:bg-civic-navy-50/30 transition-all text-center"
              >
                <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Option B: Upload from Gallery</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                  Choose an existing image file from your phone storage or computer
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded-md shadow-2xs">
                  <Upload className="w-3 h-3" />
                  <span>Browse Device</span>
                </span>
              </button>
            </div>
          ) : (
            /* Selected Photo Preview Area */
            <div className="space-y-3">
              <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-950 flex items-center justify-center shadow-subtle group">
                <img
                  src={previewUrl}
                  alt="Captured civic issue"
                  className="w-full h-full object-cover"
                />

                {/* Uploading Status Overlay */}
                {isUploading && (
                  <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center text-white gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-civic-teal-400" />
                    <span className="text-xs font-semibold">Uploading photo securely to server...</span>
                  </div>
                )}

                {/* Top Action Badge */}
                {!isUploading && (
                  <div className="absolute top-3 left-3 bg-slate-900/80 text-white text-[11px] px-2.5 py-1 rounded-md font-medium backdrop-blur-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Photo Staged for AI Diagnostics</span>
                  </div>
                )}

                {/* Overlay Controls */}
                {!isUploading && (
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleOpenLiveCamera}
                      className="px-3 py-1.5 bg-black/75 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Retake</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="px-3 py-1.5 bg-black/75 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 backdrop-blur-xs transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="px-3 py-1.5 bg-red-600/90 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 backdrop-blur-xs transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>

              {selectedFile && (
                <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                  <span className="truncate max-w-[280px]">File: {selectedFile.name}</span>
                  <span>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>
              )}
            </div>
          )}

          {/* Automatic GPS Location Status Area */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-civic-navy-700" />
                <span>Automatic Device Geolocation</span>
              </span>
              <button
                type="button"
                onClick={requestDeviceLocation}
                disabled={gpsStatus === 'detecting'}
                className="text-[11px] font-semibold text-civic-navy-800 hover:text-civic-navy-950 flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${gpsStatus === 'detecting' ? 'animate-spin' : ''}`} />
                <span>Refresh GPS</span>
              </button>
            </div>

            {/* Compact GPS Status Card */}
            <div className="p-3 rounded-lg border text-xs transition-all">
              {gpsStatus === 'detecting' && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-civic-navy-700 shrink-0" />
                  <span>Detecting your location via device GPS...</span>
                </div>
              )}

              {gpsStatus === 'success' && (
                <div className="flex items-start gap-2.5 text-emerald-900 bg-emerald-50/60 -m-3 p-3 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-emerald-950">Location detected successfully</p>
                    <p className="text-[11px] text-emerald-800 font-medium">
                      {gpsAddress || `Coordinates: ${deviceLatitude?.toFixed(5)}, ${deviceLongitude?.toFixed(5)}`}
                    </p>
                    <p className="text-[10px] text-emerald-700 font-mono">
                      GPS Fix: {deviceLatitude?.toFixed(5)}° N, {deviceLongitude?.toFixed(5)}° E
                    </p>
                  </div>
                </div>
              )}

              {gpsStatus === 'denied' && (
                <div className="flex items-start gap-2 text-amber-900 bg-amber-50/70 -m-3 p-3 rounded-lg border border-amber-200">
                  <AlertCircle className="w-4 h-4 mt-0.5 text-amber-600 shrink-0" />
                  <div className="flex-1 space-y-1">
                    <p className="font-bold">Location permission denied</p>
                    <p className="text-[11px] text-amber-800">
                      Browser GPS access was blocked. Please enable location permissions in browser settings or check the box below to enter the incident location manually.
                    </p>
                    <button
                      type="button"
                      onClick={requestDeviceLocation}
                      className="mt-1 text-[11px] font-bold text-amber-900 underline"
                    >
                      Try GPS Again
                    </button>
                  </div>
                </div>
              )}

              {gpsStatus === 'timeout' && (
                <div className="flex items-start gap-2 text-slate-700 bg-slate-50 -m-3 p-3 rounded-lg border border-slate-200">
                  <AlertCircle className="w-4 h-4 mt-0.5 text-slate-500 shrink-0" />
                  <div className="flex-1 space-y-1">
                    <p className="font-bold">Unable to determine your location (Timed out)</p>
                    <p className="text-[11px] text-slate-600">
                      GPS signal could not be acquired within the time limit. Please retry or specify the location manually below.
                    </p>
                    <button
                      type="button"
                      onClick={requestDeviceLocation}
                      className="mt-1 text-[11px] font-bold text-civic-navy-800 underline"
                    >
                      Retry Location Fix
                    </button>
                  </div>
                </div>
              )}

              {gpsStatus === 'unavailable' && (
                <div className="flex items-start gap-2 text-slate-700 bg-slate-50 -m-3 p-3 rounded-lg border border-slate-200">
                  <AlertCircle className="w-4 h-4 mt-0.5 text-slate-500 shrink-0" />
                  <div className="flex-1 space-y-1">
                    <p className="font-bold">Location unavailable. Please try again.</p>
                    <p className="text-[11px] text-slate-600">
                      Geolocation requires a secure context (HTTPS/localhost) and supported browser hardware. You can check the manual location box below.
                    </p>
                  </div>
                </div>
              )}

              {gpsStatus === 'idle' && (
                <div className="flex items-center justify-between text-slate-500">
                  <span>GPS detection standby</span>
                  <button
                    type="button"
                    onClick={requestDeviceLocation}
                    className="text-[11px] font-bold text-civic-navy-800 underline"
                  >
                    Acquire GPS
                  </button>
                </div>
              )}
            </div>

            {/* Checkbox: The issue is at a different location */}
            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isDifferentLocation}
                  onChange={(e) => {
                    setIsDifferentLocation(e.target.checked);
                    if (e.target.checked && deviceLatitude !== null && deviceLongitude !== null) {
                      setManualCoords([deviceLatitude, deviceLongitude]);
                    }
                  }}
                  className="w-4 h-4 text-civic-navy-800 rounded border-slate-300 focus:ring-civic-navy-700"
                />
                <span className="text-xs font-bold text-slate-800">
                  The issue is at a different location
                </span>
              </label>
              <p className="text-[11px] text-slate-500 ml-6 mt-0.5">
                Check this if you are reporting a defect observed elsewhere (e.g. reporting from home about a road crater on another street).
              </p>
            </div>

            {/* Manual Location Form (Revealed when checkbox is checked) */}
            {isDifferentLocation && (
              <div className="mt-4 p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Reported Issue Location (Separate from Device GPS)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Search for an address or click directly on the interactive map to position the reported defect.
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded border border-amber-200">
                    Alternative Incident Site
                  </span>
                </div>

                {/* Address Search */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Search Address, Area, Landmark, or Road
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSearchAddress();
                          }
                        }}
                        placeholder="e.g. MG Road, Bhopal or Central Market"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSearchAddress}
                      disabled={isSearchingLocation}
                      className="px-3 py-2 bg-civic-navy-800 text-white text-xs font-semibold rounded-lg hover:bg-civic-navy-900 flex items-center gap-1.5"
                    >
                      {isSearchingLocation ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Search className="w-3.5 h-3.5" />
                      )}
                      <span>Search</span>
                    </button>
                  </div>

                  {/* Search Results Dropdown */}
                  {searchResults.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-lg shadow-md divide-y divide-slate-100 max-h-40 overflow-y-auto">
                      {searchResults.map((res, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectSearchResult(res)}
                          className="w-full text-left p-2.5 hover:bg-slate-50 text-xs text-slate-700 flex items-start gap-2"
                        >
                          <MapPin className="w-3.5 h-3.5 mt-0.5 text-civic-navy-700 shrink-0" />
                          <span className="truncate">{res.display_name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Manual Address & Landmark Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Manual Address / Street Name
                    </label>
                    <input
                      type="text"
                      value={manualAddress}
                      onChange={(e) => setManualAddress(e.target.value)}
                      placeholder="e.g. 4th Cross, Commercial Street"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nearest Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={manualLandmark}
                      onChange={(e) => setManualLandmark(e.target.value)}
                      placeholder="e.g. Opposite City Hospital Gate 3"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                    />
                  </div>
                </div>

                {/* Interactive Mini Leaflet Map Picker */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <Crosshair className="w-3 h-3 text-red-600" />
                      <span>Interactive Map Pin (Click to reposition defect)</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {manualCoords[0].toFixed(5)}° N, {manualCoords[1].toFixed(5)}° E
                    </span>
                  </div>

                  <div className="h-48 w-full rounded-lg overflow-hidden border border-slate-200 relative z-0">
                    <MapContainer
                      center={manualCoords}
                      zoom={14}
                      scrollWheelZoom={false}
                      className="h-full w-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <LocationMarker position={manualCoords} setPosition={setManualCoords} />
                      <MapRecenter center={manualCoords} />
                    </MapContainer>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div className="text-[11px] text-slate-500">
              {!previewUrl ? (
                <span className="text-amber-700 font-medium">Please capture or upload a photo of the issue to proceed.</span>
              ) : !canProceedFromStep1() ? (
                <span className="text-amber-700 font-medium">Acquiring GPS location or awaiting alternative address...</span>
              ) : (
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Ready for issue details</span>
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!canProceedFromStep1()}
              onClick={() => setStep(2)}
              className={`px-5 py-2.5 text-xs font-bold rounded-lg shadow-sm flex items-center gap-2 transition-all ${
                canProceedFromStep1()
                  ? 'bg-civic-navy-800 hover:bg-civic-navy-900 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Next: Issue Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 2: ISSUE DETAILS                                                     */}
      {/* ========================================================================= */}
      {step === 2 && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Step 2: Issue Details</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Classify the infrastructure problem and provide any helpful context.
              </p>
            </div>

            {/* Small Thumbnail of Uploaded Image */}
            {previewUrl && (
              <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                <img src={previewUrl} alt="Thumbnail" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          {/* Category Selector Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-800">
              Select Problem Category:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CATEGORY_OPTIONS.map((item) => {
                const isSelected = category === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => {
                      setCategory(item.category);
                      if (!title || title === CATEGORY_OPTIONS.find((c) => c.category === category)?.defaultTitle) {
                        setTitle(item.defaultTitle);
                      }
                    }}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-civic-navy-800 bg-civic-navy-50/70 text-civic-navy-950 shadow-2xs font-semibold'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold">{item.label}</p>
                      {isSelected && <Check className="w-3.5 h-3.5 text-civic-navy-800" />}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Description Inputs */}
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Headline / Problem Summary
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief summary of the issue"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description / Observations
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide details about the issue (e.g. depth, pedestrian hazard, traffic disruption)..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700 bg-white"
              />
            </div>

            {/* Municipal Ward Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Municipal Ward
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

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reported Incident Location
                </label>
                <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 truncate">
                  {getReportedLocation().address}
                </div>
              </div>
            </div>

            {/* Notice regarding automated severity classification */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-2.5 text-xs text-slate-600">
              <Sparkles className="w-4 h-4 text-civic-teal-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-slate-900">Automated AI Severity Classification</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Severity, hazard index, and dispatch SLA are calculated automatically by YOLOv8 vision analysis and XGBoost multi-factor risk models upon submission.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Photo</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleRunAiAnalysisAndSubmit}
              className="px-6 py-2.5 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-xs font-bold rounded-lg shadow-elevated flex items-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Run AI Diagnostics & Submit</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 3: AI ANALYSIS PIPELINE PROCESSING                                  */}
      {/* ========================================================================= */}
      {step === 3 && (
        <div className="space-y-4">
          <AIAnalysisProgress currentStep={analysisStep} statusLabel={analysisStatusLabel} />
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 4: VERIFIED TICKET CONFIRMATION                                      */}
      {/* ========================================================================= */}
      {step === 4 && verifiedIncident && (
        <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-elevated text-center space-y-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto border ${
            verifiedIncident.aiAssessment === 'EVIDENCE_FOUND'
              ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
              : 'bg-amber-100 text-amber-700 border-amber-200'
          }`}>
            {verifiedIncident.aiAssessment === 'EVIDENCE_FOUND' ? (
              <CheckCircle2 className="w-10 h-10" />
            ) : (
              <AlertTriangle className="w-10 h-10" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 bg-slate-100 text-slate-800 rounded-md border border-slate-200">
                Ticket ID: {verifiedIncident.id}
              </span>
              {verifiedIncident.aiAssessment && (
                <span className={`text-[11px] font-mono font-bold uppercase px-2.5 py-1 rounded-md border ${
                  verifiedIncident.aiAssessment === 'EVIDENCE_FOUND'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}>
                  AI: {verifiedIncident.aiAssessment.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-3">
              {verifiedIncident.aiAssessment === 'EVIDENCE_FOUND'
                ? 'Incident Verified & Logged'
                : 'Incident Logged for Municipal Review'}
            </h2>
            <p className="text-xs text-slate-600 mt-1.5 max-w-lg mx-auto leading-relaxed">
              {verifiedIncident.aiExplanation ||
                'Defect photographed, analyzed by ONNX vision pipeline, and queued on the Municipal Administrator dispatch board.'}
            </p>
          </div>

          {verifiedIncident.annotatedImageUrl && (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 max-h-64 flex items-center justify-center">
              <img
                src={verifiedIncident.annotatedImageUrl}
                alt="AI annotated detection"
                className="max-h-64 w-full object-contain"
              />
            </div>
          )}

          {/* Diagnostic Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Classified Issue
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {verifiedIncident.category.replace(/_/g, ' ')}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                AI Confidence: {((verifiedIncident.confidence || 0.94) * 100).toFixed(1)}%
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Assessed Severity
              </p>
              <div className="mt-1">
                <SeverityBadge level={verifiedIncident.severity} score={verifiedIncident.riskScore} size="sm" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Numerical Risk Score: {verifiedIncident.riskScore}/100
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Dispatch SLA
              </p>
              <p className="text-sm font-bold text-civic-navy-800 mt-1">
                {verifiedIncident.slaHours || 24} Hours
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Priority Score: {verifiedIncident.priorityScore}
              </p>
            </div>
          </div>

          {/* Reported Location Details */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Reported Incident Location
            </p>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-civic-navy-700 mt-0.5 shrink-0" />
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-slate-900">
                  {verifiedIncident.location.address || 'Reported Incident Site'}
                </p>
                {verifiedIncident.location.landmark && (
                  <p className="text-slate-500 text-[11px]">
                    Landmark: {verifiedIncident.location.landmark}
                  </p>
                )}
                <p className="font-mono text-[11px] text-slate-600">
                  Coordinates: {verifiedIncident.location.latitude.toFixed(6)}, {verifiedIncident.location.longitude.toFixed(6)}
                </p>

                {verifiedIncident.location.isDifferentLocation && (
                  <div className="mt-1 inline-block text-[10px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Reported at separate incident site from citizen device GPS (GPS fix:{' '}
                    {verifiedIncident.location.deviceLatitude?.toFixed(4)},{' '}
                    {verifiedIncident.location.deviceLongitude?.toFixed(4)})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/incidents/${verifiedIncident.id}`}
              className="px-5 py-2.5 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-2"
            >
              <span>View Deep Incident Telemetry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleResetWorkflow}
              className="px-4 py-2.5 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Report Another Problem
            </button>
          </div>
        </div>
      )}

      {/* Live Webcam / Camera Viewfinder Modal */}
      <LiveCameraModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={handleLiveCameraCapture}
        onFallbackToFilePicker={() => cameraInputRef.current?.click()}
      />
    </div>
  );
};
