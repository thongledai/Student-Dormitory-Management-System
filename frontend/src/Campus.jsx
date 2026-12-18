import React from "react";

export default function Campus() {
  return (
    <svg viewBox="0 0 620 420" aria-hidden="true" className="campus">
      <circle cx="452" cy="137" r="96" fill="#ffdb85" />
      <path
        fill="#fff"
        opacity=".68"
        d="M58 118q0-15 20-16 12-41 49-19 24-2 31 16 27 1 26 19ZM386 88q5-21 26-19 16-36 46-10 33-4 40 29Z"
      />
      <path
        d="M238 62q12 1 16 11 6-12 18-13M283 37q9-1 14 7 4-9 12-10M534 145q8-1 14 8 6-9 15-10"
        fill="none"
        stroke="#277768"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path fill="#9fdbbd" d="M0 285Q140 150 287 258T620 200V420H0Z" />
      {[
        [330, 185, 4],
        [67, 215, 3],
        [173, 129, 6],
      ].map(([x, y, count], i) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <path fill="#fef8df" d="M0 0h160v265H0Z" />
          <path fill="#5bb7a2" d="M160 0l52 21v246h-52Z" />
          <path fill="#0a5249" d="M-7 -9H160l60 24v9L160 3H-7Z" />
          {Array.from({ length: count }, (_, j) => (
            <g key={j} transform={"translate(0 " + (j * 37 + 13) + ")"}>
              {[0, 1, 2, 3, 4].map((k) => (
                <g key={k}>
                  <rect
                    x={k * 29 + 12}
                    width="19"
                    height="25"
                    fill={k === j % 5 ? "#ffbd68" : "#24595a"}
                  />
                  <rect
                    x={k * 29 + 13}
                    y="1"
                    width="7"
                    height="23"
                    fill="#fff"
                    opacity=".25"
                  />
                </g>
              ))}
              <path d="M-4 19H160v9H-4Z" fill="#f6b873" />
              <path d="M160 19l54 20v9l-54-20Z" fill="#338d7a" />
              <path
                d="M174 5l12 5v14l-12-5ZM193 12l11 4v15l-11-4Z"
                fill="#0d6159"
              />
            </g>
          ))}
          {i === 2 && <path d="M9 -9v-25h69v25" fill="#52b89d" />}
        </g>
      ))}
      <path d="M0 351Q150 318 313 351T620 322V420H0Z" fill="#68b892" />
      {[30, 96, 161, 420, 503, 582].map((x, j) => (
        <g
          key={x}
          transform={
            "translate(" +
            x +
            " " +
            (355 + (j % 3) * 15) +
            ") scale(" +
            (j % 2 ? 1.2 : 0.82) +
            ")"
          }
        >
          <ellipse
            cy="-84"
            rx="38"
            ry="70"
            fill={j % 2 ? "#147460" : "#28997a"}
          />
          <path
            d="M0-110V0M0-60l-18-21M0-44l19-25"
            stroke="#094d46"
            strokeWidth="4"
            fill="none"
          />
        </g>
      ))}
      <path
        fill="#074e46"
        d="M0 362q44-45 92 0 31-44 78-7 61-7 97 65H0ZM620 344q-44-34-91 10-56-34-80 28-55-11-67 38h238Z"
      />
      <path d="M294 351H330L404 420H209Z" fill="#ffedc3" />
    </svg>
  );
}
