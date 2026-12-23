"use client";

import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import apiInstance from "@/utils/apiInstance";

const Social = ({ apiBaseUrl }: { apiBaseUrl: string }) => {
  const [googleAvailable, setGoogleAvailable] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    apiInstance
      .get("/auth/providers")
      .then((res) => {
        if (mounted && typeof res.data?.google === "boolean") {
          setGoogleAvailable(res.data.google);
        }
      })
      .catch(() => {
        // Keep visible as fallback if provider check fails transiently
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!googleAvailable) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="relative flex justify-center items-center">
        <span className="text-xs uppercase tracking-wider text-muted-foreground bg-card z-10 px-3">
          or continue with
        </span>
        <span className="w-full h-px absolute left-0 top-1/2 -translate-y-1/2 bg-border" />
      </div>
      <Button variant="outline" type="button" className="w-full h-11" asChild>
        <a href={`${apiBaseUrl}/auth/google`}>
          <Image
            src="/assets/auth/google.svg"
            className="h-4 w-4 mr-2.5"
            width={18}
            height={18}
            alt="Google"
          />
          Continue with Google
        </a>
      </Button>
    </div>
  );
};

export default Social;
