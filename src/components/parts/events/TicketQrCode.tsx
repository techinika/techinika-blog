"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Clock, QrCode } from "lucide-react";

interface TicketQrCodeProps {
  value: string;
  confirmed: boolean;
  size?: number;
}

export default function TicketQrCode({
  value,
  confirmed,
  size = 160,
}: TicketQrCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!confirmed || !value) {
      return;
    }

    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });

    return () => {
      active = false;
    };
  }, [confirmed, value, size]);

  if (!confirmed) {
    return (
      <div className="bg-slate-50 p-6 rounded-xl my-5 flex flex-col items-center justify-center gap-2 border border-slate-100">
        <Clock size={30} className="text-amber-600" />
        <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
          Pass Unlocks After Confirmation
        </span>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 p-5 rounded-xl my-5 flex flex-col items-center justify-center border border-slate-100">
      {qrDataUrl ? (
        <img
          src={qrDataUrl}
          alt="Event check-in QR code"
          width={size}
          height={size}
          className="rounded-lg bg-white p-1.5 border border-slate-200/80"
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="flex items-center justify-center bg-white rounded-lg border border-slate-200/80 text-slate-400"
        >
          <QrCode size={48} />
        </div>
      )}
      <span className="text-[11px] font-medium text-slate-500 mt-2.5">
        Scan at event check-in
      </span>
    </div>
  );
}
