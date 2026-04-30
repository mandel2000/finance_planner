"use client";

import { Suspense } from "react";
import { ThemeToggle } from "./ThemeToggle";

export function ThemeToggleBoundary() {
  return (
    <Suspense fallback={<div className="h-9 w-9" />}>
      <ThemeToggle />
    </Suspense>
  );
}
