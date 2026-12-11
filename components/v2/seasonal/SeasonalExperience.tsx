"use client";

import React from "react";
import { seasonalConfig } from "@/lib/seasonal";
import { Snowfall } from "./Snowfall";

/**
 * Root-level seasonal wrapper mounted once in `app/layout.tsx`.
 * Keeps global atmospheric effects (such as Snowfall) persistent across route navigation.
 */
export const SeasonalExperience: React.FC = () => {
  if (!seasonalConfig.enabled) {
    return null;
  }

  return <Snowfall />;
};
