
import React, { useRef, useState, useCallback } from 'react';
import { Camera, RefreshCw, Check, X, Zap } from 'lucide-react';

interface FaceCaptureProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

export const FaceCapture = ({ onCapture, onClose }: FaceCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setIsCameraReady(true);
      }
    } catch (err) {
      alert("Camera access denied. Please enable permissions.");
      onClose();
    }
  }, [onClose]);

  React.useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        setCapturedImage(dataUrl);
      }
    }
  };

  const confirmPhoto = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };

  return (
    <div className="flex flex-col items-center space-y-6 animate-in fade-in zoom-in duration-300">
      <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-[3rem] overflow-hidden border-4 border-slate-900 shadow-fab-3d bg-slate-100 group">
        {!capturedImage ? (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover scale-x-[-1]"
            />
            <div className="absolute inset-0 border-[16px] border-slate-900/10 pointer-events-none" />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <Zap className="text-white/20" size={48} />
            </div>
          </>
        ) : (
          <img src={capturedImage} className="w-full h-full object-cover scale-x-[-1]" alt="Captured" />
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="flex items-center space-x-4">
        {!capturedImage ? (
          <>
            <button 
              onClick={onClose}
              className="p-4 bg-slate-100 text-slate-400 rounded-3xl active:scale-90 transition-all"
            >
              <X size={24} />
            </button>
            <button 
              disabled={!isCameraReady}
              onClick={takePhoto}
              className="w-20 h-20 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-premium active:scale-95 transition-all border-4 border-white ring-4 ring-slate-900/5"
            >
              <div className="w-14 h-14 rounded-full border-2 border-white/50" />
            </button>
            <button 
              onClick={startCamera}
              className="p-4 bg-slate-100 text-slate-400 rounded-3xl active:scale-90 transition-all"
            >
              <RefreshCw size={24} />
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={() => setCapturedImage(null)}
              className="px-8 py-4 bg-slate-100 text-slate-600 rounded-3xl font-black text-xs uppercase tracking-widest active:scale-90 transition-all"
            >
              Retake
            </button>
            <button 
              onClick={confirmPhoto}
              className="px-8 py-4 bg-emerald-600 text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-100 active:scale-90 transition-all flex items-center space-x-2"
            >
              <Check size={18} strokeWidth={3} />
              <span>Confirm Face</span>
            </button>
          </>
        )}
      </div>
      <p className="label-text text-center px-8">Align face within the frame for executive verification.</p>
    </div>
  );
};
