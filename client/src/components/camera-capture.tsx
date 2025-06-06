import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, X, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface CameraCaptureProps {
  onCapture: (blob: Blob) => void;
  onCancel: () => void;
}

export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    setIsLoading(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      // Fallback to file input
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          onCapture(file);
        }
      };
      input.click();
    } finally {
      setIsLoading(false);
    }
  }, [onCapture]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        // Create blob and image URL immediately
        canvas.toBlob((blob) => {
          if (blob) {
            const imageUrl = URL.createObjectURL(blob);
            setCapturedImage(imageUrl);
            setCapturedBlob(blob);
          }
        }, "image/jpeg", 0.8);
      }
    }
  }, []);

  const confirmCapture = useCallback(() => {
    if (capturedBlob) {
      onCapture(capturedBlob);
      stopCamera();
    }
  }, [capturedBlob, onCapture, stopCamera]);

  const retakePhoto = useCallback(() => {
    if (capturedImage) {
      URL.revokeObjectURL(capturedImage);
    }
    setCapturedImage(null);
    setCapturedBlob(null);
    // Restart camera if it was stopped
    if (!stream) {
      startCamera();
    }
  }, [capturedImage, stream, startCamera]);

  const handleCancel = useCallback(() => {
    stopCamera();
    if (capturedImage) {
      URL.revokeObjectURL(capturedImage);
    }
    onCancel();
  }, [stopCamera, capturedImage, onCancel]);

  // Start camera on mount
  useEffect(() => {
    startCamera();
  }, [startCamera]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (capturedImage) {
        URL.revokeObjectURL(capturedImage);
      }
    };
  }, [stopCamera, capturedImage]);

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="p-0">
          <div className="relative aspect-[4/3] bg-black rounded-t-lg overflow-hidden">
            {!capturedImage ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white">Loading camera...</div>
                  </div>
                )}
              </>
            ) : (
              <img
                src={capturedImage}
                alt="Captured plant"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="p-4 flex justify-center space-x-4">
            <Button
              variant="outline"
              size="lg"
              onClick={handleCancel}
              className="flex items-center space-x-2"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </Button>

            {!capturedImage ? (
              <Button
                size="lg"
                onClick={capturePhoto}
                disabled={!stream || isLoading}
                className="bg-forest hover:bg-forest/90 flex items-center space-x-2"
              >
                <Camera className="w-4 h-4" />
                <span>Capture</span>
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={retakePhoto}
                  className="flex items-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake</span>
                </Button>
                <Button
                  size="lg"
                  onClick={confirmCapture}
                  className="bg-forest hover:bg-forest/90 flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Use Photo</span>
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
