import { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, DollarSign, ExternalLink, Plus, Sparkles, X } from 'lucide-react';

type Page = 'Today' | 'Money' | 'Body' | 'Journal';

type Status = 'À envoyer' | 'Envoyée' | 'Relance à faire' | 'Réponse reçue' | 'Entretien' | 'Refus' | 'Offre';

type Application = {
  id: string;
  company: string;
  role: string;
  jobType: string;
  appliedDate: string;
  offerUrl: string;
  status: Status;
  notes: string;
  createdAt: string;
};

type MoneyProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
  onMissionComplete?: () => void;
};

const STATUSES: Status[] = ['À envoyer', 'Envoyée', 'Relance à faire', 'Réponse reçue', 'Entretien', 'Refus', 'Offre'];

const todayInParis = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const v = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${v.year}-${v.month}-${v.day}`;
};

const emptyForm = () => ({
  company: '',
  role: '',
  jobType: 'Job étudiant',
  appliedDate: todayInParis(),
  offerUrl: '',
  status: 'À envoyer' as Status,
  notes: '',
});

function loadApplications(): Application[] {
  try {
    return JSON.parse(localStorage.getItem('reboot-job-applications') || '[]');
  } catch {
    return [];
  }
}

function statusTone(status: string) {
  if (status === 'Offre' || status === 'Entretien') return 'positive';
  if (status === 'Refus') return 'negative';
  if (status === 'À envoyer') return 'muted';
  return 'active';
}

export default function Money({ onBack, onNavigate, onMissionComplete }: MoneyProps) {
  const [applications, setApplications] = useState<Application[]>(loadApplications);
  const [editing, setEditing] = useState<Application | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState('');

  const today = todayInParis();
  const todaySent = applications.filter(
    (a) => a.appliedDate === today && a.status !== 'À envoyer'
  ).length;

  const stats = useMemo(() => ({
    sent: applications.filter((a) => a.status !== 'À envoyer').length,
    responses: applications.filter((a) => ['Réponse reçue', 'Entretien', 'Offre'].includes(a.status)).length,
    interviews: applications.filter((a) => ['Entretien', 'Offre'].includes(a.status)).length,
    offers: applications.filter((a) => a.status === 'Offre').length,
  }), [applications]);

  const saveAll = (next: Application[]) => {
    setApplications(next);
    localStorage.setItem('reboot-job-applications', JSON.stringify(next));
    const sent = next.filter((a) => a.appliedDate === today && a.status !== 'À envoyer').length;
    if (sent >= 5) onMissionComplete?.();
  };

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2200);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  };

  const openEdit = (application: Application) => {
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

  const saveApplication = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      showNotice('Entreprise et poste sont requis');
      return;
    }

    if (editing) {
      saveAll(applications.map((a) => a.id === editing.id ? { ...a, ...form } : a));
      showNotice('Candidature mise à jour');
    } else {
      saveAll([
        ...applications,
        {
          id: crypto.randomUUID(),
          ...form,
          createdAt: new Date().toISOString(),
        },
      ]);
      showNotice('Candidature enregistrée');
    }

    setFormOpen(false);
    setEditing(null);
  };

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

        <section className="reboot-money-stats">
          {[
            ['Candidatures envoyées', stats.sent],
            ['Réponses reçues', stats.responses],
            ['Entretiens obtenus', stats.interviews],
            ['Offres obtenues', stats.offers],
          ].map(([label, value]) => (
            <article className="reboot-money-stat" key={String(label)}>
              <div className="reboot-money-stat-value">{value}</div>
              <div className="reboot-card-label">{label}</div>
            </article>
          ))}
        </section>

        <button type="button" className="reboot-primary-action" onClick={openCreate}>
          <Plus size={18} strokeWidth={2.5} /> AJOUTER UNE CANDIDATURE
        </button>

        {formOpen && (
          <section className="reboot-card reboot-money-form-card">
            <div className="reboot-form-heading">
              <div>
                <div className="reboot-card-label">{editing ? 'Modifier la candidature' : 'Nouvelle candidature'}</div>
                <p className="reboot-form-title">{editing ? editing.company : 'Make the next move.'}</p>
              </div>
              <button type="button" className="reboot-icon-button" onClick={() => setFormOpen(false)}>
                <X size={17} />
              </button>
            </div>

            <form className="reboot-money-form" onSubmit={saveApplication}>
              <label>Entreprise<input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></label>
              <label>Poste<input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></label>
              <label>Type de job<input value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })} /></label>
              <label>Date<input type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} /></label>
              <label>Lien de l'offre<input type="url" value={form.offerUrl} onChange={(e) => setForm({ ...form, offerUrl: e.target.value })} /></label>
              <label>Statut<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="reboot-money-full-field">Notes<textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
              <button className="reboot-primary-action reboot-money-submit" type="submit">
                {editing ? 'ENREGISTRER LES MODIFICATIONS' : 'ENREGISTRER LA CANDIDATURE'}
              </button>
            </form>
          </section>
        )}

        <section className="reboot-money-mission reboot-card">
          <div className="reboot-card-label">Today's money mission</div>
          <p className="reboot-mission">Envoyer 5 candidatures aujourd'hui.</p>
          <div className="reboot-money-progress-row">
            <span>{Math.min(todaySent, 5)} / 5 candidatures aujourd'hui</span>
            {todaySent >= 5 && <strong><Check size={13} /> COMPLETED</strong>}
          </div>
          <div className="reboot-progress">
            <span style={{ width: `${Math.min((todaySent / 5) * 100, 100)}%` }} />
          </div>
        </section>

        <section>
          <div className="reboot-section-head">
            <h2 className="reboot-section-title">MES CANDIDATURES</h2>
            <span className="reboot-section-meta">{applications.length} enregistrées</span>
          </div>

          {applications.length === 0 ? (
            <div className="reboot-card reboot-money-empty">Aucune candidature pour l'instant.</div>
          ) : (
            <div className="reboot-money-list">
              {applications.map((application) => (
                <button type="button" className="reboot-money-application" key={application.id} onClick={() => openEdit(application)}>
                  <span className="reboot-money-application-main">
                    <strong>{application.company}</strong>
                    <span>{application.role} · {application.jobType}</span>
                    <small>
                      {application.appliedDate}
                      {application.offerUrl && <> · <ExternalLink size={11} /> lien</>}
                    </small>
                  </span>
                  <span className={`reboot-money-status reboot-money-status--${statusTone(application.status)}`}>
                    {application.status}<ChevronRight size={15} />
                  </span>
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
              <button
                type="button"
                key={item.label}
                className="reboot-nav-item"
                aria-current={selected ? 'page' : undefined}
                onClick={() => onNavigate(item.label)}
              >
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
