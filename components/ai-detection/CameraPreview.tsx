"use client";

import { RefObject } from "react";
import { FaCamera } from "react-icons/fa";
import { FaCameraRotate } from "react-icons/fa6";

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>;
  facingMode: "environment" | "user";
  onCapture: () => void;
  onFlip: () => void;
  onCancel: () => void;
};

const CameraPreview = ({
  videoRef,
  facingMode,
  onCapture,
  onFlip,
  onCancel,
}: Props) => {
  return (
    <div className="flex flex-col items-center gap-4">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full max-w-xl rounded-2xl ring-1 ring-black/5 bg-ink-black ${
          facingMode === "user" ? "-scale-x-100" : ""
        }`}
      />
      <div className="flex flex-wrap gap-2 sm:gap-3 justify-center items-center">
        <button
          type="button"
          onClick={onCapture}
          className="flex items-center gap-2 bg-[#538d97] px-5 sm:px-6 py-2 text-sm sm:text-base text-cream font-semibold rounded-full hover:bg-[#172b3a] transition duration-300 cursor-pointer"
        >
          <FaCamera size={18} />
          Capture
        </button>
        <button
          type="button"
          onClick={onFlip}
          className="flex items-center gap-2 px-5 sm:px-6 py-2 text-sm sm:text-base font-semibold rounded-full ring-1 ring-[#c9d6d2] text-ink-black hover:bg-cream transition duration-300 cursor-pointer"
        >
          <FaCameraRotate size={18} />
          {facingMode === "environment" ? "Front" : "Back"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-2 px-5 sm:px-6 py-2 text-sm sm:text-base font-semibold rounded-full ring-1 ring-[#c9d6d2] text-ink-black hover:bg-cream transition duration-300 cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default CameraPreview;
