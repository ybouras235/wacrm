"use client";

import { useState, useTransition } from "react";
import type { AdminState } from "@/lib/actions/admin";

export function DeleteButton({ action, label }: { action: () => Promise<AdminState>; label: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`Supprimer définitivement « ${label} » ?`)) return;
          start(async () => {
            const res = await action();
            if (res?.status === "error") setError(res.message ?? "Suppression impossible.");
          });
        }}
        className="text-xs uppercase tracking-[0.14em] text-[#9b3b2a] underline underline-offset-4 disabled:opacity-50"
      >
        {pending ? "Suppression…" : "Supprimer"}
      </button>
      {error && <p role="alert" className="mt-2 max-w-sm text-xs text-[#9b3b2a]">{error}</p>}
    </div>
  );
}
