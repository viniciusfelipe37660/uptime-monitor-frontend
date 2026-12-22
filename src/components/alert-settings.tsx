'use client';

import { useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api';
import type { Project } from '@/lib/types';

function describeError(err: unknown): string {
  if (err instanceof ApiError && err.status === 400) {
    return 'O Discord não aceitou esse link. Confira se copiou a URL inteira do webhook.';
  }
  if (err instanceof ApiError && err.status === 429) {
    return 'Muitas tentativas. Espere um minuto e tente de novo.';
  }
  return 'Não foi possível salvar. Tente de novo.';
}

export function AlertSettings({
  project,
  onChange,
}: {
  project: Project;
  onChange: (project: Project) => void;
}) {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(options: RequestInit) {
    setError(null);
    setSaving(true);
    try {
      onChange(await apiFetch<Project>(`/projects/${project.id}/alerts`, options));
      setWebhookUrl('');
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-4 flex flex-col gap-3 rounded border border-zinc-200 bg-white p-4">
      <h2 className="font-medium text-zinc-900">Alertas no Discord</h2>
      {project.discordAlerts ? (
        <>
          <p className="text-sm text-zinc-600">
            Ativados. O canal recebe um aviso quando um site cai e outro quando
            volta.
          </p>
          <button
            type="button"
            disabled={saving}
            onClick={() => save({ method: 'DELETE' })}
            className="self-start rounded border border-zinc-300 px-4 py-2 text-zinc-700 hover:border-zinc-500 disabled:opacity-50"
          >
            Desativar
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save({
              method: 'PUT',
              body: JSON.stringify({ discordWebhookUrl: webhookUrl.trim() }),
            });
          }}
          className="flex flex-col gap-3"
        >
          <label htmlFor="webhook" className="text-sm text-zinc-600">
            No Discord, abra Editar canal → Integrações → Webhooks, crie um e
            cole a URL aqui. Vamos enviar uma mensagem de teste.
          </label>
          <input
            id="webhook"
            required
            type="url"
            autoComplete="off"
            placeholder="https://discord.com/api/webhooks/..."
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          <button
            type="submit"
            disabled={saving}
            className="self-start rounded bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {saving ? 'Testando...' : 'Ativar alertas'}
          </button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
