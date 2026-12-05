"use client";

import Image from "next/image";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ORN } from "@/config/ornaments";

const CALM_EASE = [0.22, 1, 0.36, 1] as const;

/** Titik pijar lentera emas di menara & bentang Jembatan Ampera. */
const LANTERNS = [
  { left: "34%", top: "27%", size: "w-8 h-8", delay: 0, dur: 4.4 },
  { left: "66%", top: "27%", size: "w-8 h-8", delay: 1.1, dur: 4.8 },
  { left: "44%", top: "57%", size: "w-6 h-6", delay: 0.6, dur: 3.9 },
  { left: "56%", top: "57%", size: "w-6 h-6", delay: 1.8, dur: 4.2 },
] as const;

/** Riak pantulan cahaya Sungai Musi di bawah pilar jembatan. */
const MUSI_RIPPLES = [
  { left: "16%", bottom: "11%", width: "22%", delay: 0.2, dur: 5.6, amp: 12 },
  { left: "40%", bottom: "8%", width: "26%", delay: 1.1, dur: 6.4, amp: -14 },
  { left: "64%", bottom: "12%", width: "18%", delay: 0.7, dur: 5.2, amp: 10 },
  { left: "26%", bottom: "5%", width: "24%", delay: 1.9, dur: 6.8, amp: -11 },
  { left: "52%", bottom: "4%", width: "20%", delay: 2.4, dur: 6.0, amp: 13 },
] as const;

/**
 * Ilustrasi Jembatan Ampera hidup bergaya cat air Palembang:
 * - Masuk tenang saat di-scroll dengan paralaks kedalaman halus
 * - Mengambang lembut (floating breath) mengikuti irama angin Sungai Musi
 * - Pijar lampu menara hangat & riak kilau air Sungai Musi yang mengalir pelan
 */
export function AmperaBridgeMotion({ className = "mx-auto mt-8 w-[96%]", sizes = "460px" }: { className?: string; sizes?: string }) {
  const o = ORN.amperaBridge;
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [14, -14]);

  return (
    <motion.div
      ref={wrapRef}
      aria-hidden
      className={`pointer-events-none relative select-none will-change-transform ${className}`}
      initial={reduce ? false : { opacity: 0, scale: 0.94, y: 16 }}
      animate={inView || reduce ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
      transition={{ duration: 1.1, ease: CALM_EASE }}
    >
      <motion.div style={{ y: scrollY }} className="relative will-change-transform">
        {/* Gerak napas/mengambang jembatan di atas cakrawala */}
        <motion.div
          className="relative will-change-transform"
          style={{ transformOrigin: "50% 65%" }}
          animate={
            reduce || !inView
              ? undefined
              : {
                  y: [0, -3.5, 0],
                  scale: [1, 1.016, 1],
                  rotate: [-0.25, 0.25, -0.25],
                }
          }
          transition={{ duration: 9.0, ease: "easeInOut", repeat: Infinity, delay: 0.8 }}
        >
          <Image
            src={o.src}
            alt=""
            width={o.w}
            height={o.h}
            sizes={sizes}
            draggable={false}
            className="h-auto w-full"
          />

          {/* Pijar lentera emas lembut di menara dan geladak jembatan */}
          {!reduce &&
            inView &&
            LANTERNS.map((lamp, idx) => (
              <motion.span
                key={idx}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[5px] ${lamp.size}`}
                style={{
                  left: lamp.left,
                  top: lamp.top,
                  background: "radial-gradient(circle, rgba(245,214,123,0.75) 0%, rgba(212,175,55,0.28) 45%, transparent 72%)",
                }}
                animate={{
                  opacity: [0.22, 0.72, 0.22],
                  scale: [0.88, 1.2, 0.88],
                }}
                transition={{
                  duration: lamp.dur,
                  delay: 0.9 + lamp.delay,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
              />
            ))}
        </motion.div>

        {/* Riak arus Sungai Musi yang mengalir perlahan di bawah jembatan */}
        {!reduce && inView && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] overflow-hidden">
            {MUSI_RIPPLES.map((ripple, idx) => (
              <motion.span
                key={idx}
                className="absolute block h-[2.5px] rounded-full will-change-transform"
                style={{
                  left: ripple.left,
                  bottom: ripple.bottom,
                  width: ripple.width,
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(212,175,55,0.45) 35%, rgba(245,232,208,0.7) 50%, rgba(212,175,55,0.45) 65%, transparent 100%)",
                }}
                animate={{
                  x: [-ripple.amp, ripple.amp, -ripple.amp],
                  scaleX: [0.88, 1.12, 0.88],
                  opacity: [0.16, 0.56, 0.16],
                }}
                transition={{
                  duration: ripple.dur,
                  delay: 0.7 + ripple.delay,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
              />
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
