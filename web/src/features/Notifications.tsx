import { useEffect, useState } from 'react';
import { BellRing, Send } from 'lucide-react';
import { cloud } from '../lib/cloud';
import { subscribeDevice, syncPush, type PushState } from '../lib/push';
import { useFeatures } from '../lib/features';

/** Réglages des rappels envoyés par le serveur (fonction push-reminders), même app fermée. */
export type NotifPrefs = {
  morning: { on: boolean; time: string }; evening: { on: boolean; time: string }; habits: { on: boolean; time: string };
  agenda: { on: boolean; minutes: number }; weekly: { on: boolean; day: number; time: string }; supplements: { on: boolean };
  plan: { on: boolean; time: string }; birthdays: { on: boolean; time: string };
  prayers: { on: boolean; minutes: number }; fasting: { on: boolean; time: string }; water: { on: boolean; time: string }; allahName: { on: boolean; time: string }; verse: { on: boolean; time: string }; honneur: { on: boolean; time: string }; soin: { on: boolean; time: string }; cles: { on: boolean; time: string }; enCours: { on: boolean; time: string };
  carnet: { on: boolean; time: string }; wird: { on: boolean }; gratitude: { on: boolean; time: string }; habitsWeek: { on: boolean; time: string };
  nudge: { on: boolean; time: string }; plannerWeek: { on: boolean; time: string }; newYear: { on: boolean; time: string };
};
export const DEFAULT_PREFS: NotifPrefs = {
  morning: { on: true, time: '08:00' }, evening: { on: true, time: '21:00' }, habits: { on: true, time: '19:00' },
  agenda: { on: true, minutes: 15 }, weekly: { on: true, day: 0, time: '18:00' }, supplements: { on: true },
  plan: { on: true, time: '19:30' }, birthdays: { on: true, time: '09:00' },
  prayers: { on: true, minutes: 5 }, fasting: { on: true, time: '20:30' }, water: { on: true, time: '16:00' }, allahName: { on: true, time: '16:00' }, verse: { on: true, time: '08:00' }, honneur: { on: true, time: '19:00' }, soin: { on: true, time: '21:15' }, cles: { on: true, time: '09:00' }, enCours: { on: true, time: '20:30' },
  carnet: { on: true, time: '20:00' }, wird: { on: true }, gratitude: { on: true, time: '21:30' }, habitsWeek: { on: true, time: '18:30' },
  nudge: { on: true, time: '13:00' }, plannerWeek: { on: true, time: '18:00' }, newYear: { on: true, time: '18:30' },
};
const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const merge = (v: unknown): NotifPrefs => {
  const p = (v && typeof v === 'object' ? v : {}) as Partial<NotifPrefs>;
  return { morning: { ...DEFAULT_PREFS.morning, ...p.morning }, evening: { ...DEFAULT_PREFS.evening, ...p.evening }, habits: { ...DEFAULT_PREFS.habits, ...p.habits },
    agenda: { ...DEFAULT_PREFS.agenda, ...p.agenda }, weekly: { ...DEFAULT_PREFS.weekly, ...p.weekly }, supplements: { ...DEFAULT_PREFS.supplements, ...p.supplements },
    plan: { ...DEFAULT_PREFS.plan, ...p.plan }, birthdays: { ...DEFAULT_PREFS.birthdays, ...p.birthdays },
    prayers: { ...DEFAULT_PREFS.prayers, ...p.prayers }, fasting: { ...DEFAULT_PREFS.fasting, ...p.fasting }, water: { ...DEFAULT_PREFS.water, ...p.water }, allahName: { ...DEFAULT_PREFS.allahName, ...p.allahName }, verse: { ...DEFAULT_PREFS.verse, ...p.verse }, honneur: { ...DEFAULT_PREFS.honneur, ...p.honneur }, soin: { ...DEFAULT_PREFS.soin, ...p.soin }, cles: { ...DEFAULT_PREFS.cles, ...p.cles }, enCours: { ...DEFAULT_PREFS.enCours, ...p.enCours }, carnet: { ...DEFAULT_PREFS.carnet, ...p.carnet }, wird: { ...DEFAULT_PREFS.wird, ...p.wird }, gratitude: { ...DEFAULT_PREFS.gratitude, ...p.gratitude }, habitsWeek: { ...DEFAULT_PREFS.habitsWeek, ...p.habitsWeek },
    nudge: { ...DEFAULT_PREFS.nudge, ...p.nudge }, plannerWeek: { ...DEFAULT_PREFS.plannerWeek, ...p.plannerWeek }, newYear: { ...DEFAULT_PREFS.newYear, ...p.newYear } };
};

export function NotificationSettings() {
  const [prefs, setPrefs] = useState<NotifPrefs>(DEFAULT_PREFS);
  const [device, setDevice] = useState<PushState>('unknown');
  const [busy, setBusy] = useState(false);
  const { islam } = useFeatures();
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!cloud) return;
    void cloud.from('notification_prefs').select('prefs').maybeSingle().then(({ data }) => { if (data) setPrefs(merge(data.prefs)); });
    void syncPush().then(setDevice);
  }, []);

  const save = async (next: NotifPrefs) => {
    setPrefs(next);
    if (!cloud) return;
    const { data: u } = await cloud.auth.getUser();
    const { error } = await cloud.from('notification_prefs').upsert({ user_id: u.user?.id, prefs: next, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, updated_at: new Date().toISOString() });
    setMsg(error ? 'Réglages non enregistrés.' : '');
  };

  const enable = async () => {
    if (!cloud) return;
    setBusy(true); setMsg('');
    try {
      if (await Notification.requestPermission() !== 'granted') throw new Error('Notifications refusées : autorise-les dans les réglages du téléphone.');
      await subscribeDevice();
      await save(prefs);
      setDevice('on'); setMsg('Notifications activées sur cet appareil.');
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Activation impossible.'); }
    finally { setBusy(false); }
  };
  const disable = async () => {
    if (!cloud) return;
    setBusy(true);
    try {
      const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (sub) { await cloud.from('push_subscriptions').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
      setDevice('off'); setMsg('Notifications désactivées sur cet appareil.');
    } finally { setBusy(false); }
  };
  const test = async () => {
    if (!cloud) return;
    const { data, error } = await cloud.functions.invoke('push-reminders', { body: { action: 'test' } });
    setMsg(error || !data?.sent ? 'Test non envoyé : vérifie que les notifications sont activées.' : 'Notification de test envoyée.');
  };

  const row = (label: string, hint: string, on: boolean, set: (on: boolean) => void, extra?: React.ReactNode) => <div className="notif-row">
    <div className="toggle-row"><span><strong>{label}</strong><small>{hint}</small></span>
      <button className={'switch' + (on ? ' on' : '')} role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)}><span /></button></div>
    {on && extra}</div>;
  const time = (value: string, set: (v: string) => void) => <input type="time" className="time-input" value={value} onChange={(e) => set(e.target.value)} />;

  return <section className="panel form-stack notif-settings">
    <h2><BellRing size={18} /> Notifications</h2>
    {device === 'unsupported' ? <p className="muted">{isIos() && !standalone()
      ? 'Sur iPhone, ajoute d’abord l’app à l’écran d’accueil (Partager › Sur l’écran d’accueil), puis ouvre-la depuis l’icône pour activer les notifications.'
      : 'Ce navigateur ne prend pas en charge les notifications.'}</p>
      : device === 'on' ? <div className="button-group"><span className="pill-ok">Activées sur cet appareil</span>
        <button className="button ghost small" onClick={() => void test()}><Send size={14} /> Tester</button>
        <button className="button ghost small" disabled={busy} onClick={() => void disable()}>Désactiver ici</button></div>
      : <button className="button primary wide" disabled={busy || device === 'unknown'} onClick={() => void enable()}>{busy ? 'Activation…' : 'Activer les notifications sur cet appareil'}</button>}
    {isIos() && !standalone() && device !== 'unsupported' && <p className="fineprint">Sur iPhone, les notifications ne marchent que depuis l’app ajoutée à l’écran d’accueil.</p>}

    {islam && <>{row('Heures de prière', 'Avant chaque prière, selon ta position (Ma spiritualité › Horaires des prières). En pause pendant tes règles.', prefs.prayers.on, (on) => void save({ ...prefs, prayers: { ...prefs.prayers, on } }),
      <select value={prefs.prayers.minutes} onChange={(e) => void save({ ...prefs, prayers: { ...prefs.prayers, minutes: Number(e.target.value) } })}>
        {[0, 5, 10, 15].map((m) => <option key={m} value={m}>{m ? m + ' min avant' : 'À l’heure'}</option>)}</select>)}
    {row('Jeûnes recommandés', 'La veille au soir : lundi, jeudi, jours blancs, ‘Arafat, Achoura.', prefs.fasting.on, (on) => void save({ ...prefs, fasting: { ...prefs.fasting, on } }),
      time(prefs.fasting.time, (v) => void save({ ...prefs, fasting: { ...prefs.fasting, time: v } })))}
    {row('Nom d’Allah du jour', 'Le nom du jour, en arabe, avec son sens.', prefs.allahName.on, (on) => void save({ ...prefs, allahName: { ...prefs.allahName, on } }),
      time(prefs.allahName.time, (v) => void save({ ...prefs, allahName: { ...prefs.allahName, time: v } })))}
    {row('Verset du jour', 'Le même verset que dans Le Coran, en français.', prefs.verse.on, (on) => void save({ ...prefs, verse: { ...prefs.verse, on } }),
      time(prefs.verse.time, (v) => void save({ ...prefs, verse: { ...prefs.verse, time: v } })))}</>}
    {row('Ma journée', 'Chaque matin : ta priorité, tes rendez-vous, tes tâches et tes habitudes du jour.', prefs.morning.on, (on) => void save({ ...prefs, morning: { ...prefs.morning, on } }),
      time(prefs.morning.time, (v) => void save({ ...prefs, morning: { ...prefs.morning, time: v } })))}
    {row('Un petit pas', 'À midi, une seule action concrète à faire maintenant.', prefs.nudge.on, (on) => void save({ ...prefs, nudge: { ...prefs.nudge, on } }),
      time(prefs.nudge.time, (v) => void save({ ...prefs, nudge: { ...prefs.nudge, time: v } })))}
    {row('Clôturer ma journée', 'Chaque soir : ce qui est fait, ce qui reste, ton débriefing.', prefs.evening.on, (on) => void save({ ...prefs, evening: { ...prefs.evening, on } }),
      time(prefs.evening.time, (v) => void save({ ...prefs, evening: { ...prefs.evening, time: v } })))}
    {row('Mes habitudes', 'Rappel des habitudes du jour pas encore cochées.', prefs.habits.on, (on) => void save({ ...prefs, habits: { ...prefs.habits, on } }),
      time(prefs.habits.time, (v) => void save({ ...prefs, habits: { ...prefs.habits, time: v } })))}
    {row('Ma semaine en habitudes', 'Le dimanche : habitudes cochées sur la semaine et ta plus belle série.', prefs.habitsWeek.on, (on) => void save({ ...prefs, habitsWeek: { ...prefs.habitsWeek, on } }),
      time(prefs.habitsWeek.time, (v) => void save({ ...prefs, habitsWeek: { ...prefs.habitsWeek, time: v } })))}
    {row('Agenda', 'Avant chaque rendez-vous, événement ou tâche avec une heure.', prefs.agenda.on, (on) => void save({ ...prefs, agenda: { ...prefs.agenda, on } }),
      <select value={prefs.agenda.minutes} onChange={(e) => void save({ ...prefs, agenda: { ...prefs.agenda, minutes: Number(e.target.value) } })}>
        {[0, 5, 15, 30, 60].map((m) => <option key={m} value={m}>{m ? m + ' min avant' : 'À l’heure'}</option>)}</select>)}
    {row('Mes compléments', 'À l’heure de chaque complément, tant que la prise n’est pas cochée.', prefs.supplements.on, (on) => void save({ ...prefs, supplements: { on } }))}
    {row('Bilan de la semaine', 'Ton résumé de la semaine est prêt.', prefs.weekly.on, (on) => void save({ ...prefs, weekly: { ...prefs.weekly, on } }),
      <div className="inline-pick"><select value={prefs.weekly.day} onChange={(e) => void save({ ...prefs, weekly: { ...prefs.weekly, day: Number(e.target.value) } })}>
        {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select>{time(prefs.weekly.time, (v) => void save({ ...prefs, weekly: { ...prefs.weekly, time: v } }))}</div>)}
    {row('Mon planner de la semaine', 'Le dimanche : poser ton focus et tes 3 priorités pour les 7 jours.', prefs.plannerWeek.on, (on) => void save({ ...prefs, plannerWeek: { ...prefs.plannerWeek, on } }),
      time(prefs.plannerWeek.time, (v) => void save({ ...prefs, plannerWeek: { ...prefs.plannerWeek, time: v } })))}
    {row('Préparer 2027', 'Le 21 décembre, une invitation au rituel de fin d’année ; du 25 au 31, une question par soir.', prefs.newYear.on, (on) => void save({ ...prefs, newYear: { ...prefs.newYear, on } }),
      time(prefs.newYear.time, (v) => void save({ ...prefs, newYear: { ...prefs.newYear, time: v } })))}
    {row('Préparer ma semaine', 'Le dimanche soir, l’assistant t’aide à planifier la semaine (ajouts à valider).', prefs.plan.on, (on) => void save({ ...prefs, plan: { ...prefs.plan, on } }),
      time(prefs.plan.time, (v) => void save({ ...prefs, plan: { ...prefs.plan, time: v } })))}
    {row('Anniversaires de mes proches', 'Une semaine avant, 3 jours avant et le jour J.', prefs.birthdays.on, (on) => void save({ ...prefs, birthdays: { ...prefs.birthdays, on } }),
      time(prefs.birthdays.time, (v) => void save({ ...prefs, birthdays: { ...prefs.birthdays, time: v } })))}
    {row('Ce que j’ai en cours', 'Le soir, si un défi, une quête, un parcours ou Prendre soin de moi n’est pas encore fait.', prefs.enCours.on, (on) => void save({ ...prefs, enCours: { ...prefs.enCours, on } }),
      time(prefs.enCours.time, (v) => void save({ ...prefs, enCours: { ...prefs.enCours, time: v } })))}
    {row('Mes clés du jour', 'Un jour la clé de mon ciel, l’autre le hadith du jour.', prefs.cles.on, (on) => void save({ ...prefs, cles: { ...prefs.cles, on } }),
      time(prefs.cles.time, (v) => void save({ ...prefs, cles: { ...prefs.cles, time: v } })))}
    {row('Cette semaine', 'Le lundi, puis tous les 2 jours tant que l’outil ou la fiche de la semaine n’est pas fait.', prefs.honneur.on, (on) => void save({ ...prefs, honneur: { ...prefs.honneur, on } }),
      time(prefs.honneur.time, (v) => void save({ ...prefs, honneur: { ...prefs.honneur, time: v } })))}
    {row('Mon soin du jour', 'Le soir : as-tu récité, te sens-tu mieux ? Seulement les jours où un soin t’a été proposé.', prefs.soin.on, (on) => void save({ ...prefs, soin: { ...prefs.soin, on } }),
      time(prefs.soin.time, (v) => void save({ ...prefs, soin: { ...prefs.soin, time: v } })))}
    {row('Boire de l’eau', 'L’après-midi, si tu n’as pas encore noté tes 8 verres.', prefs.water.on, (on) => void save({ ...prefs, water: { ...prefs.water, on } }),
      time(prefs.water.time, (v) => void save({ ...prefs, water: { ...prefs.water, time: v } })))}
    {islam && row('Mon dhikr du jour', '4 fois dans la journée, seulement si tu as du retard sur ton objectif.', prefs.wird.on, (on) => void save({ ...prefs, wird: { on } }))}
    {row('Ma gratitude', 'Le soir, si tu n’as rien noté. Sans compteur, sans pression.', prefs.gratitude.on, (on) => void save({ ...prefs, gratitude: { ...prefs.gratitude, on } }),
      time(prefs.gratitude.time, (v) => void save({ ...prefs, gratitude: { ...prefs.gratitude, time: v } })))}
    {row('Mon carnet', 'La veille de ta page du mois, un rappel discret.', prefs.carnet.on, (on) => void save({ ...prefs, carnet: { ...prefs.carnet, on } }),
      time(prefs.carnet.time, (v) => void save({ ...prefs, carnet: { ...prefs.carnet, time: v } })))}
    {msg && <p role="status" className="fineprint">{msg}</p>}
  </section>;
}
