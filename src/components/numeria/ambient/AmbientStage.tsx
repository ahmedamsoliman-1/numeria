"use client";

import dynamic from "next/dynamic";
import type { AmbientFieldProps } from "./AmbientField";

/**
 * Client-only wrapper: three.js touches window at import time,
 * so the field is loaded without SSR.
 */
const AmbientField = dynamic(() => import("./AmbientField"), {
  ssr: false,
});

export default function AmbientStage(props: AmbientFieldProps) {
  return <AmbientField {...props} />;
}
