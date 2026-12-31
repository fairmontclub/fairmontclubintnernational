"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function RootTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    setSettled(false);
    const timer = window.setTimeout(() => setSettled(true), 450);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <div
      className={settled ? "" : "animate-page-reveal"}
      onAnimationEnd={() => setSettled(true)}
    >
      {children}
    </div>
  );
}
