"use client";

import React from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { LazyMotion, domAnimation } from "framer-motion";
import { HelmetProvider } from "react-helmet-async";

export default function Providers({ children }: { children: React.ReactNode }) {
  const googleClientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
    "645594415031-qvf264s8235c1ahueop2ker2idcoda23.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <LanguageProvider>
        <HelmetProvider>
          <LazyMotion features={domAnimation}>
            <AuthProvider>{children}</AuthProvider>
          </LazyMotion>
        </HelmetProvider>
      </LanguageProvider>
    </GoogleOAuthProvider>
  );
}
