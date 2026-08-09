import { useMemo, useState } from 'react';
import { Check, Circle, Compass, DollarSign, Dumbbell, Feather, Flame, NotebookPen, Sparkles, Target } from 'lucide-react';
import Money from './pages/money';
import Body from './pages/body';
import Journal from './pages/journal';

type Page = 'Today' | 'Money' | 'Body' | 'Journal';

type Task = {
  id: string;
  name: string;
  xp: number;
  caption: string;
  icon: typeof Target;
};

const tasks: Task[] = [
  { id: 'wake', name: 'Wake Protocol', xp: 15, caption: 'Start before the world does', icon: Flame },
  { id: 'money', name: 'Money Mission', xp: 25, caption: 'One move toward freedom', icon: DollarSign },
  { id: 'focus', name: 'MIAGE Focus', xp: 20, caption: 'Deep work, no negotiation', icon: Target },
  { id: 'workout', name: 'Street Workout', xp: 20, caption: 'Earn your physical edge', icon: Dumbbell },
  { id: 'screen', name: 'Screen Limit', xp: 10, caption: 'Own your attention', icon: Compass },
  { id: 'review', name: 'Evening Review', xp: 10, caption: 'Close the loop', icon: NotebookPen },
];

const navItems: Array<{ label: Page; icon: typeof Target }> = [
  { label: 'Today', icon: Target },
  { label: 'Money', icon: DollarSign },
  { label: 'Body', icon: Dumbbell },
  { label: 'Journal', icon: Feather },
];

const PROGRAM_START = '2026-08-07';

function parisDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  let y = Number(values.year);
  let m = Number(values.month);
  let d = Number(values.day);
  const hour = Number(values.hour);

  if (hour < 6) {
    const shifted = new Date(Date.UTC(y, m - 1, d) - 86400000);
    y = shifted.getUTCFullYear();
    m = shifted.getUTCMonth() + 1;
    d = shifted.getUTCDate();
  }
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function programDayFor(key: string) {
  const start = new Date(`${PROGRAM_START}T00:00:00Z`);
  const current = new Date(`${key}T00:00:00Z`);
  return Math.min(30, Math.max(1, Math.floor((current.getTime() - start.getTime()) / 86400000) + 1));
}

function completedKey(day: number) {
  return `reboot-completed-day-${day}`;
}

function readCompleted(day: number): string[] {
  try {
    return JSON.parse(localStorage.getItem(completedKey(day)) || '[]');
  } catch {
    return [];
  }
}

function xpForIds(ids: string[]) {
  return tasks.reduce((sum, task) => sum + (ids.includes(task.id) ? task.xp : 0), 0);
}

function App() {
  const dateKey = parisDateKey();
  const programDay = programDayFor(dateKey);

  const [activePage, setActivePage] = useState<Page>('Today');
  const [notice, setNotice] = useState('');
  const [completed, setCompleted] = useState<string[]>(() => readCompleted(programDay));

  const xp = useMemo(() => xpForIds(completed), [completed]);
  const completedCount = completed.length;

  const totalXP = useMemo(() => {
    let total = 0;
    for (let day = 1; day <= programDay; day++) {
      total += day === programDay ? xp : xpForIds(readCompleted(day));
    }
    return total;
  }, [programDay, xp]);

  const activeStreak = useMemo(() => {
    let streak = 0;
    let day = programDay;

    if (xp === 0) day -= 1;
    for (; day >= 1; day--) {
      if (xpForIds(readCompleted(day)) > 0) streak += 1;
      else break;
    }
    if (xp > 0) streak = Math.max(1, streak);
    return streak;
  }, [programDay, xp]);

  const perfectStreak = useMemo(() => {
    let streak = 0;
    let day = programDay;

    if (xp < 80) day -= 1;
    for (; day >= 1; day--) {
      if (xpForIds(readCompleted(day)) >= 80) streak += 1;
      else break;
    }
    if (xp >= 80) streak = Math.max(1, streak);
    return streak;
  }, [programDay, xp]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2200);
  };

  const updateCompleted = (next: string[]) => {
    setCompleted(next);
    localStorage.setItem(completedKey(programDay), JSON.stringify(next));
  };

  const markTask = (taskId: string) => {
    if (completed.includes(taskId)) return;
    const task = tasks.find((t) => t.id === taskId);
    updateCompleted([...completed, taskId]);
    if (task) showNotice(`+${task.xp} XP · ${task.name} complete`);
  };

  const toggleTask = (task: Task) => {
    const isComplete = completed.includes(task.id);
    const next = isComplete
      ? completed.filter((id) => id !== task.id)
      : [...completed, task.id];
    updateCompleted(next);
    showNotice(isComplete ? `${task.name} reopened` : `+${task.xp} XP · ${task.name} complete`);
  };

  if (activePage === 'Money') {
    return (
      <Money
        onBack={() => setActivePage('Today')}
        onNavigate={setActivePage}
        onMissionComplete={() => markTask('money')}
      />
    );
  }

  if (activePage === 'Body') {
    return (
      <Body
        onBack={() => setActivePage('Today')}
        onWorkoutComplete={() => markTask('workout')}
      />
    );
  }

  if (activePage === 'Journal') {
    return (
      <Journal
        onBack={() => setActivePage('Today')}
        onReviewSaved={() => markTask('review')}
      />
    );
  }

  return (
    <main className="reboot-shell">
      <div className="reboot-wrap">
        <header className="reboot-header">
          <div className="reboot-wordmark">REBOOT <span>30</span></div>
          <div className="reboot-status"><i /> day {programDay} / locked in</div>
        </header>

        <section className="reboot-hero" aria-labelledby="today-title">
          <div className="reboot-dayline">
            <span className="reboot-day">DAY {String(programDay).padStart(2, '0')} / 30</span>
            <span className="reboot-kicker">private protocol</span>
          </div>
          <h1 id="today-title" className="reboot-title">TODAY IS<br /><em>THE TURN.</em></h1>
          <p className="reboot-subtitle">Thirty days to rebuild the parts of you that create freedom.</p>
        </section>

        <section className="reboot-xp" aria-label="Daily XP progress">
          <div className="reboot-xp-top">
            <div>
              <div className="reboot-xp-label">Daily output</div>
              <div className="reboot-xp-number">{xp}<small> / 100 XP</small></div>
              <div className="reboot-xp-label">Total XP : {totalXP}</div>
            </div>
            <div className="reboot-xp-mark">
              {completedCount === tasks.length ? 'DAY CLEARED' : `${completedCount} / 6 MOVES`}
            </div>
          </div>

          <div className="reboot-progress" role="progressbar" aria-valuenow={xp} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${Math.min(xp, 100)}%` }} />
          </div>

          <div className="reboot-stats">
            <div className="reboot-stat">
              <div className="reboot-stat-value">{activeStreak}</div>
              <div className="reboot-stat-label">Active streak</div>
            </div>
            <div className="reboot-stat">
              <div className="reboot-stat-value">{perfectStreak}</div>
              <div className="reboot-stat-label">Perfect streak</div>
            </div>
          </div>
        </section>

        <section aria-labelledby="tasks-title">
          <div className="reboot-section-head">
            <h2 id="tasks-title" className="reboot-section-title">THE DAILY SIX</h2>
            <span className="reboot-section-meta">no zero days</span>
          </div>

          <div className="reboot-task-list">
            {tasks.map((task, index) => {
              const isComplete = completed.includes(task.id);
              const TaskIcon = task.icon;

              return (
                <button
                  type="button"
                  key={task.id}
                  className="reboot-task"
                  data-complete={isComplete}
                  onClick={() => toggleTask(task)}
                  style={{ animationDelay: `${index * 55 + 140}ms` }}
                  aria-pressed={isComplete}
                >
                  <span className="reboot-check" aria-hidden="true">
                    {isComplete ? <Check size={15} strokeWidth={3} /> : <Circle size={10} strokeWidth={1.5} />}
                  </span>
                  <span className="reboot-task-copy">
                    <span className="reboot-task-name">{task.name}</span>
                    <span className="reboot-task-caption">
                      <TaskIcon size={10} style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }} />
                      {task.caption}
                    </span>
                  </span>
                  <span className="reboot-task-xp">+{task.xp} XP</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="reboot-card-grid" aria-label="Daily perspective">
          <article className="reboot-card reboot-card--mission">
            <div className="reboot-card-label">Today's mission</div>
            <p className="reboot-mission">Envoyer 5 candidatures à des jobs étudiants.</p>
          </article>

          <article className="reboot-card reboot-card--future">
            <div className="reboot-card-label">23-year-old me</div>
            <div className="reboot-future-lines">
              {['Sportif', 'Beau', 'Compétent', 'Libre'].map((line) => (
                <div className="reboot-future-line" key={line}>{line}</div>
              ))}
            </div>
          </article>
        </section>
      </div>

      <nav className="reboot-nav" aria-label="Main navigation">
        <div className="reboot-nav-inner">
          {navItems.map((item) => {
            const NavIcon = item.icon;
            const selected = item.label === activePage;
            return (
              <button
                type="button"
                key={item.label}
                className="reboot-nav-item"
                aria-current={selected ? 'page' : undefined}
                onClick={() => setActivePage(item.label)}
              >
                <NavIcon size={16} strokeWidth={selected ? 2.3 : 1.7} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {notice && (
        <div className="reboot-toast" role="status">
          <Sparkles size={13} />{notice}
        </div>
      )}
    </main>
  );
}

export default App;
