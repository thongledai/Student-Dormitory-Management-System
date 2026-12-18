import React from "react";
export function Avatar({ p }) {
  const words = p.name.trim().split(/\s+/);
  return (
    <span className={"avatar a" + (p.id % 5)}>
      {(words.length > 1 ? words.at(-2)[0] : "") + words.at(-1)[0]}
    </span>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <svg width="36" height="36" viewBox="0 0 36 36">
        <rect width="36" height="36" rx="11" fill="#07886b" />
        <path d="M7 27V13l10-6v20M20 27V11l9 5v11" fill="#fff" />
        <path
          stroke="#07886b"
          strokeWidth="3"
          strokeDasharray="2 3"
          d="M12 15v11m12-9v10"
        />
      </svg>
      SDMS
    </div>
  );
}
