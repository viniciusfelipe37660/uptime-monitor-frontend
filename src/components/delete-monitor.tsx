'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api';
import type { Monitor } from '@/lib/types';

export function DeleteMonitor({ monitor }: { monitor: Monitor }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      await apiFetch(`/monitors/${monitor.id}`, { method: 'DELETE' });
    } catch (err) {
      // 404: already deleted, e.g. in another tab
      if (!(err instanceof ApiError && err.status === 404)) {
        setError('Não foi possível apagar. Tente de novo.');
        setDeleting(false);
        return;
      }
    }
    // replace: "back" must not return to a monitor that no longer exists
    router.replace(`/dashboard/projects/${monitor.projectId}`);
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="mt-10 rounded border border-red-300 px-4 py-2 text-sm text-red-700 hover:border-red-500"
      >
        Apagar monitor
      </button>
    );
  }

  return (
    <section className="mt-10 flex flex-col gap-3 rounded border border-red-300 bg-white p-4">
      <p role="alert" className="text-sm text-zinc-700">
        Apagar <strong>{monitor.name}</strong>? As checagens e os incidentes
        dele também serão apagados. Não dá para desfazer.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          autoFocus
          disabled={deleting}
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
          className="rounded border border-zinc-300 px-4 py-2 text-sm text-zinc-700 hover:border-zinc-500 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="rounded bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
        >
          {deleting ? 'Apagando...' : 'Sim, apagar'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </section>
  );
}
