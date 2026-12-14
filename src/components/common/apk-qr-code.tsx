"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export const APK_DOWNLOAD_PATH = "/downloads/MediHealth.apk";

interface ApkQrCodeProps {
  size?: number;
  className?: string;
}

/**
 * Generates a scannable QR code pointing to the hosted MediHealth APK download URL.
 */
export function ApkQrCode({ size = 112, className = "" }: ApkQrCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloadUrl, setDownloadUrl] = useState<string>(APK_DOWNLOAD_PATH);

  useEffect(() => {
    let active = true;
    const fullUrl = `${window.location.origin}${APK_DOWNLOAD_PATH}`;
    setDownloadUrl(fullUrl);

    QRCode.toDataURL(fullUrl, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        // Leave fallback placeholder visible if QR canvas generation fails
      });

    return () => {
      active = false;
    };
  }, [size]);

  return (
    <a
      href={APK_DOWNLOAD_PATH}
      download="MediHealth.apk"
      title={`Download MediHealth.apk (${downloadUrl})`}
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center rounded-xl border border-border bg-white p-1.5 shadow-xs transition-transform hover:scale-[1.03] ${className}`}
    >
      {qrDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={qrDataUrl}
          alt="Scan QR code to download MediHealth Android APK"
          width={size - 12}
          height={size - 12}
          className="h-full w-full object-contain rounded-lg"
        />
      ) : (
        <span className="text-[10px] font-medium text-slate-500 text-center px-1">
          QR Loading...
        </span>
      )}
    </a>
  );
}
