import { useState } from 'react';

type JournalProps = {
  onBack: () => void;
  onReviewSaved?: () => void;
};

type JournalEntry = {
  date: string;
  win: string;
  fail: string;
  why: string;
  correction: string;
  score: number;
};

export default function Journal({ onBack, onReviewSaved }: JournalProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [win, setWin] = useState('');
  const [fail, setFail] = useState('');
  const [why, setWhy] = useState('');
  const [correction, setCorrection] = useState('');
  const [score, setScore] = useState(5);
  const [savedMessage, setSavedMessage] = useState('');

  const saveJournal = () => {
    const entry: JournalEntry = {
      date: today,
      win,
      fail,
      why,
      correction,
      score,
    };

    const existing = JSON.parse(
      localStorage.getItem('reboot-journal') || '[]'
    );

    const withoutToday = existing.filter(
      (item: JournalEntry) => item.date !== today
    );

    localStorage.setItem(
      'reboot-journal',
      JSON.stringify([...withoutToday, entry])
    );

    onReviewSaved?.();
    setSavedMessage('Bilan enregistré ✓');

    setTimeout(() => {
      setSavedMessage('');
    }, 2000);
  };

  return (
    <main className="reboot-shell">
      <div className="reboot-wrap">
        <header className="reboot-header">
          <div className="reboot-wordmark">
            REBOOT <span>30</span>
          </div>

          <button type="button" onClick={onBack}>
            ← TODAY
          </button>
        </header>

        <section className="reboot-hero">
          <span className="reboot-day">EVENING REVIEW</span>

          <h1 className="reboot-title">
            FACE THE
            <br />
            <em>DAY.</em>
          </h1>

          <p className="reboot-subtitle">
            Tu ne cherches pas une journée parfaite. Tu cherches à comprendre
            ce qui t'a fait avancer ou reculer.
          </p>
        </section>

        <section className="reboot-card">
          <div className="reboot-card-label">
            Qu'est-ce que j'ai bien fait aujourd'hui ?
          </div>

          <textarea
            value={win}
            onChange={(e) => setWin(e.target.value)}
            placeholder="Exemple : j'ai envoyé 5 candidatures..."
            rows={4}
          />
        </section>

        <section className="reboot-card">
          <div className="reboot-card-label">
            Où est-ce que j'ai cédé ?
          </div>

          <textarea
            value={fail}
            onChange={(e) => setFail(e.target.value)}
            placeholder="Exemple : 2 heures de scroll après le réveil..."
            rows={4}
          />
        </section>

        <section className="reboot-card">
          <div className="reboot-card-label">
            Pourquoi ?
          </div>

          <textarea
            value={why}
            onChange={(e) => setWhy(e.target.value)}
            placeholder="Fatigue, ennui, peur, flemme, environnement..."
            rows={4}
          />
        </section>

        <section className="reboot-card">
          <div className="reboot-card-label">
            Qu'est-ce que je corrige demain ?
          </div>

          <textarea
            value={correction}
            onChange={(e) => setCorrection(e.target.value)}
            placeholder="Une seule correction concrète..."
            rows={4}
          />
        </section>

        <section className="reboot-card">
          <div className="reboot-card-label">
            Note de la journée
          </div>

          <div
            style={{
              fontSize: '2rem',
              marginTop: 12,
              marginBottom: 12,
            }}
          >
            {score} / 10
          </div>

          <input
            type="range"
            min="1"
            max="10"
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </section>

        <button
          type="button"
          onClick={saveJournal}
          style={{
            width: '100%',
            marginTop: 24,
            marginBottom: 80,
          }}
        >
          ENREGISTRER LE BILAN
        </button>

        {savedMessage && (
          <div className="reboot-toast">
            {savedMessage}
          </div>
        )}
      </div>
    </main>
  );
}