"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import Script from "next/script";
import styles from "./CookieConsent.module.css";

const CONSENT_KEY = "dekids-cookie-consent-v1";
const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-KC03K1BBMB";
const isValidMeasurementId = /^G-[A-Z0-9]+$/i.test(measurementId ?? "");

type Consent = "accepted" | "rejected" | "pending";

const consentChangeEvent = "dekids-cookie-consent-change";

function getConsent(): Consent {
  if (typeof window === "undefined") return "pending";

  const savedConsent = window.localStorage.getItem(CONSENT_KEY);
  return savedConsent === "accepted" || savedConsent === "rejected" ? savedConsent : "pending";
}

function subscribeToConsent(callback: () => void) {
  window.addEventListener(consentChangeEvent, callback);
  return () => window.removeEventListener(consentChangeEvent, callback);
}

function GoogleAnalytics() {
  if (!isValidMeasurementId || !measurementId) return null;

  return (
    <>
      <Script id="ga4-config" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${measurementId}');`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
    </>
  );
}

export function CookieConsent() {
  const consent = useSyncExternalStore(subscribeToConsent, getConsent, () => "pending");

  const saveConsent = (value: Exclude<Consent, "pending">) => {
    window.localStorage.setItem(CONSENT_KEY, value);
    window.dispatchEvent(new Event(consentChangeEvent));
  };

  return (
    <>
      {consent === "accepted" && <GoogleAnalytics />}
      {consent === "pending" && (
        <section className={styles.banner} aria-label="Preferencias de cookies">
          <p>
            Usamos cookies analíticas para entender cómo se usa Dekids y mejorar la experiencia. Puedes aceptar o
            continuar solo con las necesarias. <Link href="/politica-de-cookies">Conoce más</Link>.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={() => saveConsent("rejected")}>
              Solo necesarias
            </button>
            <button type="button" className={styles.primary} onClick={() => saveConsent("accepted")}>
              Aceptar cookies
            </button>
          </div>
        </section>
      )}
    </>
  );
}
