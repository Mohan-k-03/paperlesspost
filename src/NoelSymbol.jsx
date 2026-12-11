import React from "react";

export default function NoelSymbol({ size = 38, className = "" }) {
  return (
    <img
      src="/noel-symbol.svg"
      width={size}
      height={size}
      alt="Noel & Co. emblem"
      className={className}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: "inline-block",
        flexShrink: 0,
      }}
    />
  );
}
