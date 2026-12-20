"use client";

import dynamic from "next/dynamic";

/** Kamera & pelacak wajahnya baru diunduh saat filter dibuka. */
export const LazyFilterCamera = dynamic(() => import("./FilterCamera").then((m) => m.FilterCamera), { ssr: false });
