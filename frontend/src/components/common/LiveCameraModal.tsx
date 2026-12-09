import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, X, SwitchCamera, AlertCircle, RefreshCw, Upload, Sparkles } from 'lucide-react';

interface LiveCameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
  onFallbackToFilePicker: () => void;
}

export const LiveCameraModal: React.FC<LiveCameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  onFallbackToFilePicker,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasMultipleCameras, setHasMultipleCameras] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);

  // Stop camera tracks cleanly
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  // Start Camera Stream
  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      setIsInitializing(true);
      setCameraError(null);

      // Stop any existing stream
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Camera access (getUserMedia) is not supported in this browser context. Please use the device file picker.'
        );
        setIsInitializing(false);
        return;
      }

      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });

        setStream(newStream);

        if (videoRef.current) {
          videoRef.current.srcObject = newStream;
          await videoRef.current.play().catch(() => {});
        }

        // Check for multiple video input devices
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoDevices = devices.filter((d) => d.kind === 'videoinput');
          setHasMultipleCameras(videoDevices.length > 1);
        } catch {
          setHasMultipleCameras(false);
        }
      } catch (err: any) {
        console.warn('Camera stream request failed:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setCameraError(
            'Camera permission was denied. Please allow camera permissions in your browser address bar, or use the file picker.'
          );
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setCameraError(
            'No physical camera or webcam detected on this device. Please choose an image from your files.'
          );
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          setCameraError(
            'Camera is already in use by another application. Please close the other program and retry.'
          );
        } else {
          setCameraError(
            `Could not start camera (${err.message || 'Unknown error'}). Please try the file picker.`
          );
        }
      } finally {
        setIsInitializing(false);
      }
    },
    [stream]
  );

  useEffect(() => {
    if (isOpen) {
      startCamera(facingMode);
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  // Switch between front and rear cameras
  const handleToggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // Capture Current Video Frame
  const handleSnapPhoto = () => {
    if (!videoRef.current || isCapturing) return;
    setIsCapturing(true);

    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable');

      // Draw the video frame onto canvas
      ctx.drawImage(video, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const capturedFile = new File(
              [blob],
              `live_camera_${Date.now()}.jpg`,
              { type: 'image/jpeg' }
            );
            stopCamera();
            onCapture(capturedFile);
          } else {
            setCameraError('Failed to capture frame from video stream.');
            setIsCapturing(false);
          }
        },
        'image/jpeg',
        0.95
      );
    } catch (err: any) {
      console.error('Frame snapshot error:', err);
      setCameraError('Failed to take picture. Please retry.');
      setIsCapturing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/60 z-10">
          <div className="flex items-center gap-2 text-white">
            <Camera className="w-4 h-4 text-civic-teal-400" />
            <span className="text-xs font-bold tracking-wide">Live Camera Viewfinder</span>
          </div>

          <div className="flex items-center gap-2">
            {hasMultipleCameras && (
              <button
                type="button"
                onClick={handleToggleFacingMode}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1 transition-colors"
                title="Switch Camera (Front/Rear)"
              >
                <SwitchCamera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Flip</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Viewfinder Window */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[420px] overflow-hidden">
          {/* Live Video Feed */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              isInitializing || cameraError ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Initializing Spinner */}
          {isInitializing && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-civic-teal-400" />
              <span className="text-xs font-medium">Opening camera hardware...</span>
            </div>
          )}

          {/* Camera Access Error Fallback Banner */}
          {cameraError && (
            <div className="absolute inset-0 p-6 flex flex-col items-center justify-center text-center bg-slate-950/90 text-slate-200">
              <div className="w-12 h-12 rounded-full bg-red-950/60 border border-red-800 text-red-400 flex items-center justify-center mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">Camera Unavailable</h4>
              <p className="text-xs text-slate-400 max-w-sm mb-5 leading-relaxed">
                {cameraError}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    onClose();
                    onFallbackToFilePicker();
                  }}
                  className="px-4 py-2 rounded-lg bg-civic-teal-600 hover:bg-civic-teal-700 text-xs font-bold text-white flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File Instead</span>
                </button>
              </div>
            </div>
          )}

          {/* Viewfinder Target Reticle & Crosshairs Overlay */}
          {!isInitializing && !cameraError && (
            <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between">
              {/* Corner framing brackets */}
              <div className="flex justify-between">
                <div className="w-8 h-8 border-t-2 border-l-2 border-white/70 rounded-tl-lg" />
                <div className="w-8 h-8 border-t-2 border-r-2 border-white/70 rounded-tr-lg" />
              </div>

              {/* Guidance text in center */}
              <div className="text-center">
                <span className="text-[11px] font-medium text-white/80 bg-black/50 px-3 py-1 rounded-full backdrop-blur-xs border border-white/10">
                  Align defect in frame & click shutter below
                </span>
              </div>

              <div className="flex justify-between">
                <div className="w-8 h-8 border-b-2 border-l-2 border-white/70 rounded-bl-lg" />
                <div className="w-8 h-8 border-b-2 border-r-2 border-white/70 rounded-br-lg" />
              </div>
            </div>
          )}
        </div>

        {/* Modal Controls Footer */}
        <div className="px-4 py-4 bg-slate-950/90 border-t border-slate-800 flex flex-col items-center gap-2">
          {!cameraError && (
            <div className="flex items-center justify-center gap-6 w-full">
              {/* Capture Shutter Button */}
              <button
                type="button"
                disabled={isInitializing || isCapturing}
                onClick={handleSnapPhoto}
                className="group relative flex items-center justify-center w-16 h-16 rounded-full bg-white p-1 shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                title="Click Photo"
              >
                <div className="w-full h-full rounded-full bg-civic-navy-900 group-hover:bg-civic-navy-950 flex items-center justify-center text-white transition-colors">
                  <Camera className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
                </div>
                {/* Outer focus pulse ring */}
                <div className="absolute -inset-1.5 rounded-full border-2 border-white/40 group-hover:border-civic-teal-400 animate-pulse pointer-events-none" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between w-full pt-1 text-[11px] text-slate-400">
            <span>Click photo to stage for YOLOv8 analysis</span>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
                onFallbackToFilePicker();
              }}
              className="text-civic-teal-400 hover:underline flex items-center gap-1"
            >
              <span>Or choose from computer/gallery</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
