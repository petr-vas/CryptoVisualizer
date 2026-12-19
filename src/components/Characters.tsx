import { useId } from "react";
import { motion, type MotionValue } from "framer-motion";
import alice from "../assets/alice.png";
import bob from "../assets/bob.png";
import observer from "../assets/observer.png";
import "./characters.css";

export function Portrait({ role }: { role: "alice" | "bob" }) {
  const mask = useId();
  const girl = role === "alice";
  return (
    <svg className="portrait" viewBox="0 -22 1024 660" aria-hidden>
      <g className="breath">
        <image href={girl ? alice : bob} width="1024" height="1536" />
        {girl && (
          <>
            <defs>
              <radialGradient id={mask + "fade"}>
                <stop offset=".69" stopColor="white" />
                <stop offset="1" stopColor="black" />
              </radialGradient>
              <mask
                id={mask}
                maskUnits="userSpaceOnUse"
                x="380"
                y="235"
                width="300"
                height="290"
              >
                <ellipse
                  cx="535"
                  cy="377"
                  rx="136"
                  ry="127"
                  fill={"url(#" + mask + "fade)"}
                />
              </mask>
            </defs>
            <g mask={"url(#" + mask + ")"}>
              <image
                className="jacket"
                href={alice}
                width="1024"
                height="1536"
              />
            </g>
          </>
        )}
        <g
          className="eyelids"
          stroke="#482031"
          strokeWidth="4"
          fill={girl ? "#efad9f" : "#df9078"}
        >
          {girl ? (
            <>
              <path
                d="M473 108Q499 100 514 131Q490 137 473 108"
                stroke="none"
              />
              <path d="M473 110Q486 128 511 128" fill="none" />
              <path
                d="M532 139Q543 124 556 139L548 153Q537 149 532 139"
                stroke="none"
              />
              <path d="M533 140Q541 151 554 142" fill="none" />
            </>
          ) : (
            <>
              <path d="M519 112Q532 92 555 102Q547 120 519 115" stroke="none" />
              <path d="M522 112Q536 115 552 104" fill="none" />
              <path
                d="M477 124Q489 112 497 122L494 132L479 133Z"
                stroke="none"
              />
              <path d="M478 128Q486 132 496 122" fill="none" />
            </>
          )}
        </g>
      </g>
    </svg>
  );
}

export function Watcher({
  gaze,
  blink,
}: {
  gaze: MotionValue<string>;
  blink: MotionValue<number>;
}) {
  const id = useId();
  // Coordinates use the original 1752 × 897 illustration. Only the lens moves;
  // the camera housings, neon rim and outer casing stay fixed.
  const opening =
    "M365 410C535 327 654 190 876 190S1217 323 1387 410C1194 512 1096 619 876 619S540 505 365 410Z";
  return (
    <svg className="observer" viewBox="0 0 1752 897" aria-hidden>
      <defs>
        <clipPath id={id + "window"}>
          <path d={opening} />
        </clipPath>
        <clipPath id={id + "lens"}>
          <circle cx="876" cy="393" r="248" />
        </clipPath>
        <radialGradient id={id + "light"} cy=".9" r=".86">
          <stop stopColor="#c998ff" />
          <stop offset=".48" stopColor="#543885" />
          <stop offset="1" stopColor="#090820" />
        </radialGradient>
      </defs>
      <image href={observer} width="1752" height="897" />
      <g clipPath={"url(#" + id + "window)"}>
        <rect x="340" y="180" width="1090" height="450" fill="#130f2e" />
        <g className="shutter">
          <motion.g
            className="aperture"
            style={{ scaleY: blink, originX: "50%", originY: "50%" }}
          >
            <path d={opening} fill={"url(#" + id + "light)"} />
            <path
              d="M390 445L494 390H1258L1362 445"
              fill="none"
              stroke="#83e9ff"
              strokeWidth="6"
            />
            <g className="scan">
              <motion.g className="gaze" style={{ transform: gaze }}>
                <circle
                  cx="876"
                  cy="393"
                  r="262"
                  fill="#180d33"
                  stroke="#55ddff"
                  strokeWidth="8"
                  strokeDasharray="130 18 42 21"
                />
                <g clipPath={"url(#" + id + "lens)"}>
                  <image href={observer} width="1752" height="897" />
                </g>
                <circle cx="876" cy="392" r="69" fill="#080318" />
                <ellipse
                  cx="929"
                  cy="341"
                  rx="28"
                  ry="17"
                  fill="#fff"
                  transform="rotate(-32 929 341)"
                />
              </motion.g>
            </g>
          </motion.g>
        </g>
      </g>
      <path d={opening} stroke="#cc83ff" strokeWidth="7" fill="none" />
    </svg>
  );
}
