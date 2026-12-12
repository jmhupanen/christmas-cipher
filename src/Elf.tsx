export function Elf({ speaking, pose }: { speaking: boolean; pose: string }) {
  return (
    <svg
      className={"elf " + pose + (speaking ? " talking" : "")}
      viewBox="0 0 400 470"
      aria-hidden="true"
    >
      <defs>
        {[
          ["skin", "#ffdfb4", "#f39a70"],
          ["cap", "#f6503e", "#a61425"],
          ["coat", "#43a67a", "#064e42"],
          ["fur", "#fffdf0", "#f3d9aa"],
          ["hair", "#b55127", "#59251d"],
          ["wax", "#fa5549", "#ad1022"],
        ].map(([id, a, b]) => (
          <linearGradient key={id} id={id} x2=".35" y2="1">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <radialGradient id="cheek">
          <stop stopColor="#f76959" />
          <stop offset="1" stopColor="#f76959" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke="#422023" strokeWidth="3.5" strokeLinejoin="round">
        <path
          fill="url(#coat)"
          d="M66 465Q37 397 96 352Q104 312 153 300H247Q296 310 304 352Q363 397 334 465Z"
        />
        <path
          fill="#073f36"
          stroke="none"
          d="M128 360L167 440H230L277 351Q221 392 128 360"
        />
        <path
          fill="url(#cap)"
          d="M235 344Q310 346 319 420L301 406L287 427L278 408L260 420L229 373"
        />
        <path
          fill="url(#cap)"
          d="M102 304Q94 325 110 341Q151 379 265 352Q308 339 293 305Q286 278 251 280L154 279Q113 277 102 304"
        />
        <path
          fill="none"
          stroke="#ffb250"
          strokeWidth="6"
          d="M110 326Q180 367 289 320"
        />
        <g className="head">
          <path
            fill="url(#hair)"
            d="M85 210Q53 142 154 131L284 151Q340 208 304 249Q326 278 294 274Q294 313 263 290L130 296Q87 312 98 274Q63 277 85 240"
          />
          {[-1, 1].map((s) => (
            <g key={s} transform={"translate(200 0) scale(" + s + " 1)"}>
              <path
                fill="url(#skin)"
                d="M90 229Q124 190 162 185Q168 244 112 273Q81 284 90 229"
              />
              <path
                fill="#e57960"
                stroke="none"
                d="M109 239Q122 214 149 205Q141 229 125 233Q140 252 107 258Z"
              />
            </g>
          ))}
          <path
            fill="url(#skin)"
            d="M96 214Q96 113 198 127Q307 120 303 228C327 276 275 326 200 326S74 279 96 214"
          />
          <path
            fill="url(#hair)"
            d="M92 235Q68 193 97 155L282 143Q321 169 305 230Q278 215 266 179Q256 209 216 201L228 182Q192 212 151 194L168 170Q141 190 120 184Q126 220 92 235"
          />
          {[-1, 1].map((s) => (
            <g key={s} transform={"translate(200 0) scale(" + s + " 1)"}>
              <ellipse
                cx="70"
                cy="264"
                rx="35"
                ry="25"
                fill="url(#cheek)"
                stroke="none"
              />
              <path
                d="M28 211Q47 199 59 213"
                fill="none"
                stroke="#72331f"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <g className="eyes" stroke="none">
                <ellipse cx="43" cy="239" rx="13" ry="18" fill="#382025" />
                <circle cx="39" cy="232" r="5" fill="#fff" />
                <circle cx="48" cy="244" r="2" fill="#ffca7c" />
              </g>
              <path
                d="M58 266h.5m11 -4h.5m7 7h.5"
                stroke="#b9523a"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          ))}
          <ellipse
            cx="200"
            cy="260"
            rx="12"
            ry="8"
            fill="#ee835d"
            stroke="none"
          />
          <path
            className="mouth"
            d="M175 279Q200 290 225 279C216 308 184 308 175 279"
            fill="#69212a"
          />
          <path
            d="M188 294Q200 286 212 294Q201 302 188 294"
            stroke="none"
            fill="#ff8374"
          />
          <path
            fill="url(#cap)"
            d="M78 157C89 76 139 5 249 21Q324 24 343 109L311 116Q297 80 258 91L292 156Z"
          />
          <path
            fill="#ff7660"
            stroke="none"
            d="M117 102Q160 20 258 35Q187 35 159 99Z"
          />
          <path
            d="M258 91Q251 74 223 65"
            fill="none"
            stroke="#ab1e26"
            strokeLinecap="round"
            strokeWidth="6"
          />
          <path
            fill="url(#fur)"
            d="M65 177Q48 145 77 130Q76 110 110 110Q125 92 150 99Q177 84 198 95Q225 83 250 98Q284 94 292 115Q325 119 318 151Q331 184 303 187Q277 171 253 178Q225 165 195 173Q161 165 135 179Q103 175 84 192Q68 195 65 177"
          />
          <circle fill="url(#fur)" cx="335" cy="122" r="32" />
          <g transform="translate(113 143)">
            <path
              fill="#18724d"
              d="M0 0Q-33 0-40-29L-22-27L-20-40Q-1-30 0 0Q9-35 33-37L30-22L45-18Q26 4 0 0"
            />
            {[
              [0, -10],
              [-10, 2],
              [9, 4],
            ].map(([x, y]) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r="10"
                fill="url(#wax)"
                strokeWidth="2"
              />
            ))}
          </g>
        </g>
        <g className="letter">
          <rect
            x="95"
            y="350"
            width="210"
            height="123"
            rx="9"
            fill="url(#fur)"
          />
          <path d="M96 462L200 385L304 462" stroke="#d7a975" fill="#fbe6ba" />
          <path
            className="flap"
            d="M96 355L191 422Q200 429 209 422L304 355"
            stroke="#d7a975"
            fill="#fff5df"
          />
          <g className="seal">
            <circle
              cx="200"
              cy="416"
              r="24"
              fill="url(#wax)"
              stroke="#ae2e24"
            />
            <path
              d="M200 406C185 391 175 412 200 429C225 412 215 391 200 406"
              fill="#ffce78"
              stroke="none"
            />
          </g>
        </g>
        {[-1, 1].map((s) => (
          <g key={s} transform={"translate(200 0) scale(" + s + " 1)"}>
            <g className={s === 1 ? "arm wave" : "arm"}>
              <path
                fill="url(#fur)"
                d="M147 395Q169 382 173 406Q188 424 175 438Q177 462 144 463L108 430Z"
              />
              <path
                fill="url(#cap)"
                d="M97 378Q114 347 128 370L145 394Q164 415 131 440Q110 456 82 433Q45 411 71 383Q81 371 97 378"
              />
              <path
                fill="none"
                stroke="#ffc37b"
                strokeWidth="5"
                d="M87 400l14 18m-16-2 18-14m-20 6 22 4"
              />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
