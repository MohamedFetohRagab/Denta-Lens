"use client";

import { useEffect, useRef, useState } from "react";
import { FaCamera } from "react-icons/fa";
import {
  FaCloudArrowUp,
  FaMagnifyingGlass,
  FaRotateRight,
} from "react-icons/fa6";

const AiDetectionPage = () => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }
    setError(null);
    setResult(null);
    setImage(file);
    setPreview(URL.createObjectURL(file));
    handleDetect(file);
  };

  const handleDetect = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/detect", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Detection failed, please try again");

      const contentType = res.headers.get("content-type") || "";

      if (contentType.includes("application/json")) {
        // BACKEND

        const data = await res.json();
        setResult(data.resultImage);
      } else {
        const blob = await res.blob();
        setResult(URL.createObjectURL(blob));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsCameraOpen(false);
  };

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      setError(null);
    } catch {
      setError("Camera is not available. Please allow camera permission.");
    }
  };

  useEffect(() => {
    if (isCameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraOpen]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], "teeth-photo.jpg", {
          type: "image/jpeg",
        });
        stopCamera();
        handleFile(file);
      },
      "image/jpeg",
      0.95,
    );
  };

  return (
    <div className="min-h-[calc(100vh-6rem)] flex flex-col items-center pb-10">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold text-ink-black">
          AI Caries Detection
        </h1>
        <p className="text-ink-black/60 mt-1">
          Upload a teeth photo and the AI will mark the caries location
        </p>
      </div>

      <div className="w-full max-w-4xl bg-white rounded-3xl ring-1 ring-black/5 shadow-xl shadow-black/10 p-6 flex flex-col gap-5">
        {!image && (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files[0]);
            }}
            className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-2xl p-4 cursor-pointer transition ${
              isDragging
                ? "border-[#538d97] bg-[#538d97]/10"
                : "border-[#c9d6d2] hover:border-[#538d97] hover:bg-[#538d97]/5"
            }`}
          >
            <FaCloudArrowUp size={40} className="text-[#538d97]" />
            <p className="font-bold text-ink-black sm:text-[16px] text-sm">
              Click to upload or drag the image here
            </p>
            <p className="text-sm text-ink-black/50">PNG or JPG teeth photo</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
        )}

        {isCameraOpen && (
          <div className="flex flex-col items-center gap-4">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full max-w-xl rounded-2xl ring-1 ring-black/5 bg-ink-black"
            />
            <div className="flex gap-3 justify-center items-center">
              <button
                type="button"
                onClick={capturePhoto}
                className="flex items-center gap-2 bg-[#538d97] px-6 py-2 text-cream font-semibold rounded-full hover:bg-[#172b3a] transition duration-300 cursor-pointer"
              >
                <FaCamera size={18} />
                Capture
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="flex items-center gap-2 px-6 py-2 font-semibold rounded-full ring-1 ring-[#c9d6d2] text-ink-black hover:bg-cream transition duration-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {error && (
          <p className="text-red-600 text-[16px] text-center">{error}</p>
        )}

        {(preview || result) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <h2 className="font-bold text-ink-black">Original image</h2>
              {preview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt="Uploaded teeth"
                  className="w-full rounded-2xl ring-1 ring-black/5 object-contain bg-cream"
                />
              )}
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="font-bold text-ink-black">AI result</h2>
              {isLoading ? (
                <div className="w-full aspect-square rounded-2xl bg-cream flex flex-col items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-full border-4 border-[#c9d6d2] border-t-[#538d97] animate-spin" />
                  <p className="text-ink-black/60">Analyzing image...</p>
                </div>
              ) : result ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result}
                  alt="AI detection result"
                  className="w-full rounded-2xl ring-1 ring-black/5 object-contain bg-cream"
                />
              ) : (
                <div className="w-full aspect-square rounded-2xl bg-cream flex items-center justify-center">
                  <p className="text-ink-black/40">Result will appear here</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-0.5 sm:gap-3 justify-center items-center">
          <button
            onClick={() => image && handleDetect(image)}
            disabled={!image || isLoading}
            className="flex items-center gap-2 sm:flex-row flex-col bg-[#538d97] px-4 sm-text-[16px] text-sm sm:px-6 py-2 text-cream font-semibold rounded-full hover:bg-[#172b3a] transition duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaMagnifyingGlass />
            {isLoading ? "Detecting..." : "Detect caries"}
          </button>
          <button
            type="button"
            aria-label="Take a photo"
            onClick={openCamera}
            className="flex items-center gap-2 sm:flex-row flex-col px-4 sm-text-[16px] text-sm sm:px-6 py-2 font-semibold rounded-full bg-[#538d97] text-cream justify-center shadow-lg shadow-black/20 hover:bg-[#172b3a] hover:scale-105 active:scale-95 transition duration-300 cursor-pointer"
          >
            <FaCamera size={18} />
            Take Photo
          </button>
          {(image || result) && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 sm:flex-row flex-col px-4 sm-text-[16px] text-sm sm:px-6 py-2 font-semibold rounded-full ring-1 ring-[#c9d6d2] text-ink-black hover:bg-cream transition duration-300 cursor-pointer"
            >
              <FaRotateRight />
              New image
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiDetectionPage;
