import React from "react";
import PulseWaveLoader from "./PulseWaveLoader";

export default function LoadingSpinner({ label = "Loading...", sublabel = "" }) {
  return <PulseWaveLoader variant="inline" label={label} sublabel={sublabel} />;
}
