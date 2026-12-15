"use client";

import { FaCamera } from "react-icons/fa";
import { FaMagnifyingGlass, FaRotateRight } from "react-icons/fa6";

type Props = {
  hasImage: boolean;
  hasResult: boolean;
  isLoading: boolean;
  isCameraOpen: boolean;
  onDetect: () => void;
  onOpenCamera: () => void;
  onReset: () => void;
};

const btn =
  "flex-1 sm:flex-none flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 text-[13px] sm:text-[16px] font-semibold rounded-full transition duration-300 cursor-pointer whitespace-nowrap";

const ActionButtons = ({
  hasImage,
  hasResult,
  isLoading,
  isCameraOpen,
  onDetect,
  onOpenCamera,
  onReset,
}: Props) => {
  return (
    <div className="flex gap-3 justify-center items-stretch sm:items-center w-full flex-wrap">
      <button
        onClick={onDetect}
        disabled={!hasImage || isLoading}
        className={`${btn} bg-[#538d97] text-cream hover:bg-[#172b3a] disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <FaMagnifyingGlass className="shrink-0" />
        {isLoading ? "Detecting..." : "Detect caries"}
      </button>
      <button
        type="button"
        aria-label="Take a photo"
        onClick={onOpenCamera}
        disabled={isCameraOpen}
        className={`${btn} bg-[#538d97] text-cream shadow-lg shadow-black/20 hover:bg-[#172b3a] hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <FaCamera size={18} className="shrink-0" />
        Take Photo
      </button>
      {(hasImage || hasResult) && (
        <button
          onClick={onReset}
          className={`${btn} ring-1 ring-[#c9d6d2] text-ink-black hover:bg-cream`}
        >
          <FaRotateRight className="shrink-0" />
          New image
        </button>
      )}
    </div>
  );
};

export default ActionButtons;
