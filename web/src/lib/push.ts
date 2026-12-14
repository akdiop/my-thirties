import { cloud } from './cloud';

export type PushState = 'on' | 'off' | 'unsupported' | 'unknown';
export const pushSupported = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && typeof Notification !== 'undefined';
const keyBytes = (b64: string) => { const s = (b64 + '='.repeat((4 - b64.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };

/** Abonne cet appareil (ou réutilise son abonnement) et l'enregistre côté serveur. */
export async function subscribeDevice(fresh = false) {
  if (!cloud) throw new Error('Hors ligne.');
  const reg = await navigator.serviceWorker.ready;
  const { data, error } = await cloud.functions.invoke('push-reminders', { body: { action: 'key' } });
  if (error || typeof data?.publicKey !== 'string') throw new Error('Service de notifications indisponible pour l’instant.');
  let sub = await reg.pushManager.getSubscription();
  if (sub && fresh) { await sub.unsubscribe(); sub = null; }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(data.publicKey) });
  const json = sub.toJSON();
  const { data: u } = await cloud.auth.getUser();
  const { error: e2 } = await cloud.from('push_subscriptions').upsert({ endpoint: json.endpoint, user_id: u.user?.id, subscription: json, device: navigator.userAgent.slice(0, 160) });
  if (e2) throw new Error('Appareil non enregistré.');
}

/**
 * État réel des rappels sur cet appareil. Si l'abonnement local n'est plus connu du serveur
 * (supprimé après un renouvellement d'iOS), il est recréé sans rien demander : l'autorisation est déjà donnée.
 */
export async function syncPush(): Promise<PushState> {
  if (!pushSupported()) return 'unsupported';
  if (!cloud) return 'unknown';
  if (Notification.permission !== 'granted') return 'off';
  try {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) {
      const { data } = await cloud.from('push_subscriptions').select('endpoint').eq('endpoint', sub.endpoint).maybeSingle();
      if (data) return 'on';
    }
    await subscribeDevice(Boolean(sub));
    return 'on';
  } catch { return 'off'; }
}
