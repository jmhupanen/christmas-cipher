const noise = (i: number) => (Math.sin(i * 42.1) * 4352.11 + 5000) % 1;
function Garland() {
  return (
    <svg className="lights" viewBox="0 0 540 115" aria-hidden="true">
      <path
        d="M-10 30Q235 153 526 -16"
        fill="none"
        stroke="#061b21"
        strokeWidth="5"
      />
      {Array.from({ length: 11 }, (_, i) => {
        const t = (i + 0.45) / 11;
        return (
          <g
            key={i}
            transform={
              "translate(" +
              (-10 + 490 * t + 46 * t * t) +
              " " +
              (30 + 246 * t - 292 * t * t) +
              ") rotate(" +
              (25 - 55 * t) +
              ")"
            }
          >
            <rect x="-5" width="10" height="13" rx="3" fill="#16292a" />
            <ellipse
              cx="0"
              cy="21"
              rx="7"
              ry="12"
              fill={["#ffd575", "#ff6056", "#67e8b3", "#ffc862"][i % 4]}
              style={{
                color: ["#ffce57", "#ff493f", "#35ffad", "#ffcd57"][i % 4],
                animationDelay: -i * 0.71 + "s",
              }}
            />
            <ellipse cx="-2" cy="19" rx="2" ry="5" fill="#fff9d6" />
          </g>
        );
      })}
    </svg>
  );
}

export function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      {Array.from({ length: 110 }, (_, i) => (
        <i
          key={i}
          className={i % 8 ? "snow" : "star"}
          style={{
            left: noise(i + 2) * 100 + "%",
            top: noise(i + 154) * 100 + "%",
            animationDelay: -noise(i + 62) * 18 + "s",
            animationDuration: (i % 8 ? 8 : 2) + noise(i + 10) * 8 + "s",
            opacity: noise(i + 200) * 0.72 + 0.2,
          }}
        >
          {i % 8 ? "" : "✦"}
        </i>
      ))}
      <Garland />
      <Garland />
      <svg
        className="woods"
        viewBox="0 0 1600 480"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <g id="tree">
            <path
              fill="#093a3c"
              d="M0-300L-51-171L-33-178L-76-82L-51-89L-100 0Q0-17 100 0L53-92L78-84L36-175L54-168Z"
            />
            {[-285, -213, -137].map((y, i) => (
              <path
                key={i}
                transform={
                  "translate(0 " + y + ") scale(" + (1 + i * 0.42) + ")"
                }
                fill="#c2e0e3"
                d="M0-14L-51 108Q-32 109-21 91Q-7 110 7 82Q21 105 27 96Q41 110 52 110L12 19Z"
              />
            ))}
          </g>
        </defs>
        <path fill="#427182" d="M0 130Q410 300 800 200T1600 110V480H0Z" />
        {Array.from({ length: 42 }, (_, i) => (
          <use
            key={i}
            href="#tree"
            opacity=".58"
            transform={
              "translate(" +
              i * 40 +
              " " +
              (305 + noise(i) * 95) +
              ") scale(" +
              (noise(i + 1) * 0.52 + 0.22) +
              ")"
            }
          />
        ))}
        <path fill="#a2c9d6" d="M0 341Q310 302 718 414T1600 297V480H0Z" />
        {[
          [197, 378],
          [1403, 351],
        ].map(([x, y]) => (
          <g key={x} transform={"translate(" + x + " " + y + ")"}>
            <path d="M-65 0V-67L0-128L65-67V0" fill="#863f31" />
            <path
              d="M-78-60L0-138L78-60"
              stroke="#e4f6fb"
              strokeWidth="19"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <rect
              x="-26"
              y="-62"
              width="52"
              height="51"
              fill="#ffd47a"
              style={{ filter: "drop-shadow(0 0 13px #ffa72b)" }}
            />
            <path d="M0-62V-10M-26-37H26" stroke="#7f4230" strokeWidth="5" />
          </g>
        ))}
        <path fill="#e1f3f5" d="M0 385Q210 330 520 409T1600 337V480H0Z" />
        {[
          [30, 425, 1.4],
          [128, 421, 0.76],
          [284, 400, 0.6],
          [1345, 400, 0.72],
          [1494, 432, 1.06],
          [1594, 417, 1.46],
        ].map(([x, y, s]) => (
          <use
            key={x}
            href="#tree"
            transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
          />
        ))}
        <path fill="#c0dfe9" d="M0 405Q430 455 800 412T1600 425V480H0Z" />
      </svg>
    </div>
  );
}
