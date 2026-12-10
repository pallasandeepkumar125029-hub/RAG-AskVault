"use client";

import { useId } from "react";

export default function SparkleIcon({
  size = 24,
  animated = false,
  className = "",
}) {
  const gradId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animated ? "animate-sparkle-pulse" : ""} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="2"
          y1="2"
          x2="26"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#9B72CB" />
        </linearGradient>
      </defs>
      <path
        d="M14 2C14.7 8.4 19.6 13.3 26 14C19.6 14.7 14.7 19.6 14 26C13.3 19.6 8.4 14.7 2 14C8.4 13.3 13.3 8.4 14 2Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}
