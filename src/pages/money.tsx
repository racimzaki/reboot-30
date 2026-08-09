import { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, DollarSign, ExternalLink, Plus, Sparkles, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetRebootMoneyQueryKey,
  useCreateRebootApplication,
  useGetRebootMoney,
  useUpdateRebootApplication,
} from '@workspace/api-client-react';
import type { RebootApplication, RebootApplicationInput } from '@workspace/api-client-react';

type Page = 'Today' | 'Money' | 'Body' | 'Journal';

type MoneyProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const STATUSES = [
  'À envoyer',
  'Envoyée',
  'Relance à faire',
  'Réponse reçue',
  'Entretien',
  'Refus',
  'Offre',
] as const;

type FormState = Omit<RebootApplicationInput, 'simulateDay'>;

const todayInParis = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const emptyForm = (): FormState => ({
  company: '',
  role: '',
  jobType: 'Job étudiant',
  appliedDate: todayInParis(),
  offerUrl: '',
  status: 'À envoyer',
  notes: '',
});

function statusTone(status: string) {
  if (status === 'Offre' || status === 'Entretien') return 'positive';
  if (status === 'Refus') return 'negative';
  if (status === 'À envoyer') return 'muted';
  return 'active';
}

export default function Money({ onBack, onNavigate }: MoneyProps) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRebootMoney();
  const createApplication = useCreateRebootApplication();
  const updateApplication = useUpdateRebootApplication();
  const [editing, setEditing] = useState<RebootApplication | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [notice, setNotice] = useState('');

  const applications = data?.applications ?? [];
  const stats = useMemo(
    () => [
      { label: 'Candidatures envoyées', value: data?.applicationsSent ?? 0 },
      { label: 'Réponses reçues', value: data?.responsesReceived ?? 0 },
      { label: 'Entretiens obtenus', value: data?.interviewsObtained ?? 0 },
      { label: 'Offres obtenues', value: data?.offersObtained ?? 0 },
    ],
    [data],
  );

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: getGetRebootMoneyQueryKey() });
    await queryClient.invalidateQueries({ queryKey: ['/api/reboot/today'] });
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  };

  const openEdit = (application: RebootApplication) => {
    setEditing(application);
    setForm({
      company: application.company,
      role: application.role,
      jobType: application.jobType,
      appliedDate: application.appliedDate,
      offerUrl: application.offerUrl,
      status: application.status,
      notes: application.notes,
    });
    setFormOpen(true);
  };

  const updateForm = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const saveApplication = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.company.trim() || !form.role.trim() || !form.jobType.trim() || !form.appliedDate) {
      showNotice('Entreprise, poste, type et date sont requis');
      return;
    }
    try {
      if (editing) {
        await updateApplication.mutateAsync({ id: editing.id, data: form });
        showNotice('Candidature mise à jour');
      } else {
        await createApplication.mutateAsync({ data: form });
        showNotice('Candidature enregistrée');
      }
      await refresh();
      setFormOpen(false);
      setEditing(null);
    } catch {
      showNotice('Impossible de sauvegarder la candidature');
    }
  };

  const loading = createApplication.isPending || updateApplication.isPending;
  const navItems: Array<{ label: Page; icon: typeof DollarSign }> = [
    { label: 'Today', icon: ArrowLeft },
    { label: 'Money', icon: DollarSign },
    { label: 'Body', icon: Sparkles },
    { label: 'Journal', icon: ChevronRight },
  ];

  return (
    <main className="reboot-shell">
      <div className="reboot-wrap reboot-money-wrap">
        <header className="reboot-header">
          <div className="reboot-wordmark">REBOOT <span>30</span></div>
          <button type="button" className="reboot-back" onClick={onBack}>
            <ArrowLeft size={14} /> TODAY
          </button>
        </header>

        <section className="reboot-hero">
          <div className="reboot-dayline">
            <span className="reboot-day">MONEY MISSION</span>
            <span className="reboot-kicker">marseille / rentrée</span>
          </div>
          <h1 className="reboot-title">FIND THE<br /><em>JOB.</em></h1>
          <p className="reboot-subtitle">Objectif principal : trouver un job étudiant avant ta rentrée.</p>
        </section>

        <section className="reboot-money-stats" aria-label="Money statistics">
          {stats.map((stat) => (
            <article className="reboot-money-stat" key={stat.label}>
              <div className="reboot-money-stat-value">{stat.value}</div>
              <div className="reboot-card-label">{stat.label}</div>
            </article>
          ))}
        </section>

        <button type="button" className="reboot-primary-action" onClick={openCreate}>
          <Plus size={18} strokeWidth={2.5} /> AJOUTER UNE CANDIDATURE
        </button>

        {formOpen && (
          <section className="reboot-card reboot-money-form-card" aria-label="Application form">
            <div className="reboot-form-heading">
              <div>
                <div className="reboot-card-label">{editing ? 'Modifier la candidature' : 'Nouvelle candidature'}</div>
                <p className="reboot-form-title">{editing ? editing.company : 'Make the next move.'}</p>
              </div>
              <button type="button" className="reboot-icon-button" onClick={() => setFormOpen(false)} aria-label="Fermer">
                <X size={17} />
              </button>
            </div>
            <form className="reboot-money-form" onSubmit={saveApplication}>
              <label>Entreprise<input value={form.company} onChange={(event) => updateForm('company', event.target.value)} placeholder="Ex. Decathlon" /></label>
              <label>Poste<input value={form.role} onChange={(event) => updateForm('role', event.target.value)} placeholder="Ex. Vendeur étudiant" /></label>
              <label>Type de job<input value={form.jobType} onChange={(event) => updateForm('jobType', event.target.value)} placeholder="Ex. Temps partiel" /></label>
              <label>Date de candidature<input type="date" value={form.appliedDate} onChange={(event) => updateForm('appliedDate', event.target.value)} /></label>
              <label>Lien de l'offre<input type="url" value={form.offerUrl} onChange={(event) => updateForm('offerUrl', event.target.value)} placeholder="https://..." /></label>
              <label>Statut<select value={form.status} onChange={(event) => updateForm('status', event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
              <label className="reboot-money-full-field">Notes<textarea value={form.notes} onChange={(event) => updateForm('notes', event.target.value)} placeholder="Prochaine action, contact, horaires..." rows={3} /></label>
              <button className="reboot-primary-action reboot-money-submit" type="submit" disabled={loading}>{loading ? 'ENREGISTREMENT...' : editing ? 'ENREGISTRER LES MODIFICATIONS' : 'ENREGISTRER LA CANDIDATURE'}</button>
            </form>
          </section>
        )}

        <section className="reboot-money-mission reboot-card">
          <div className="reboot-card-label">Today's money mission</div>
          <p className="reboot-mission">Envoyer 5 candidatures aujourd'hui.</p>
          <div className="reboot-money-progress-row">
            <span>{Math.min(data?.todaySent ?? 0, data?.todayGoal ?? 5)} / {data?.todayGoal ?? 5} candidatures aujourd'hui</span>
            {data?.moneyMissionCompleted && <strong><Check size={13} /> COMPLETED</strong>}
          </div>
          <div className="reboot-progress"><span style={{ width: `${Math.min(((data?.todaySent ?? 0) / (data?.todayGoal ?? 5)) * 100, 100)}%` }} /></div>
        </section>

        <section aria-labelledby="applications-title">
          <div className="reboot-section-head">
            <h2 id="applications-title" className="reboot-section-title">MES CANDIDATURES</h2>
            <span className="reboot-section-meta">{isLoading ? 'chargement' : `${applications.length} enregistrées`}</span>
          </div>
          {isError ? (
            <div className="reboot-card reboot-money-empty">Impossible de charger tes candidatures.</div>
          ) : applications.length === 0 ? (
            <div className="reboot-card reboot-money-empty">Aucune candidature pour l'instant.<br /><span>Le prochain mouvement commence ici.</span></div>
          ) : (
            <div className="reboot-money-list">
              {applications.map((application) => (
                <button type="button" className="reboot-money-application" key={application.id} onClick={() => openEdit(application)}>
                  <span className="reboot-money-application-main">
                    <strong>{application.company}</strong>
                    <span>{application.role} · {application.jobType}</span>
                    <small>{application.appliedDate}{application.offerUrl && <><span className="reboot-money-dot">·</span><ExternalLink size={11} /> lien</>}</small>
                  </span>
                  <span className={`reboot-money-status reboot-money-status--${statusTone(application.status)}`}>{application.status}<ChevronRight size={15} /></span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <nav className="reboot-nav" aria-label="Main navigation">
        <div className="reboot-nav-inner">
          {navItems.map((item) => {
            const NavIcon = item.icon;
            const selected = item.label === 'Money';
            return (
              <button type="button" key={item.label} className="reboot-nav-item" aria-current={selected ? 'page' : undefined} onClick={() => onNavigate(item.label)}>
                <NavIcon size={16} strokeWidth={selected ? 2.3 : 1.7} />{item.label}
              </button>
            );
          })}
        </div>
      </nav>
      {notice && <div className="reboot-toast" role="status"><Sparkles size={13} />{notice}</div>}
    </main>
  );
}
