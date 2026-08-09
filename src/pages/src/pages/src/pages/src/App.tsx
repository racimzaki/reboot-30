import { useState } from 'react';
import { Check, Circle, Compass, DollarSign, Dumbbell, Feather, Flame, NotebookPen, Sparkles, Target, Zap } from 'lucide-react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { getGetRebootTodayQueryKey, useGetRebootToday, useUpdateRebootTask } from '@workspace/api-client-react';
import Money from './pages/money';
import Body from './pages/body';
import Journal from './pages/journal';
type Task = {
  id: string;
  name: string;
  xp: number;
  caption: string;
  icon: typeof Target;
};

type NavItem = {
  label: string;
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

const navItems: NavItem[] = [
  { label: 'Today', icon: Target },
  { label: 'Money', icon: DollarSign },
  { label: 'Body', icon: Dumbbell },
  { label: 'Journal', icon: Feather },
];

const queryClient = new QueryClient();

function AppContent() {
  const queryClient = useQueryClient();
  const { data: today } = useGetRebootToday();
  const updateTask = useUpdateRebootTask();
  const [notice, setNotice] = useState('');
  const [activePage, setActivePage] = useState<'Today' | 'Money' | 'Body' | 'Journal'>(() => {
    const requestedPage = new URLSearchParams(window.location.search).get('page');
    return requestedPage === 'money' || requestedPage === 'body' || requestedPage === 'journal' ? (requestedPage[0].toUpperCase() + requestedPage.slice(1)) as 'Money' | 'Body' | 'Journal' : 'Today';
  });
  const programDay = today?.dayNumber ?? 1;
  const completed = today?.completedTaskIds ?? [];
  const xp = today?.todayXp ?? 0;
  const completedCount = completed.length;
  const totalXP = today?.totalXp ?? 0;
  const activeStreak = today?.activeStreak ?? 0;
  const perfectStreak = today?.perfectStreak ?? 0;

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2400);
  };

  const toggleTask = (task: Task) => {
    const isComplete = completed.includes(task.id);
    updateTask.mutate(
      { taskId: task.id, data: { completed: !isComplete } },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: getGetRebootTodayQueryKey() });
          showNotice(isComplete ? `${task.name} reopened` : `+${task.xp} XP · ${task.name} complete`);
        },
        onError: () => showNotice('Impossible de mettre à jour la tâche'),
      },
    );
  };
  if (activePage === 'Money') {
    return <Money onBack={() => setActivePage('Today')} onNavigate={setActivePage} />;
  }
  if (activePage === 'Body') {
    return <Body onBack={() => setActivePage('Today')} />;
  }
  if (activePage === 'Journal') {
    return <Journal onBack={() => setActivePage('Today')} />;
  }
  return (
    <main className="reboot-shell">
      <div className="reboot-wrap">
        <header className="reboot-header">
          <div className="reboot-wordmark">REBOOT <span>30</span></div>
          <div className="reboot-status">
            <i /> day {programDay} / locked in
          </div>
        </header>

        <section className="reboot-hero" aria-labelledby="today-title">
          <div className="reboot-dayline">
            <span className="reboot-day">
              DAY {String(programDay).padStart(2, '0')} / 30
            </span>
            <span className="reboot-kicker">private protocol</span>
          </div>
          <h1 id="today-title" className="reboot-title">TODAY IS<br /><em>THE TURN.</em></h1>
          <p className="reboot-subtitle">Thirty days to rebuild the parts of you that create freedom.</p>
        </section>

        <section className="reboot-xp" aria-label="Daily XP progress">
          <div className="reboot-xp-top">
            <div>
              <div className="reboot-xp-label">Daily output</div>
              <div className="reboot-xp-number" data-testid="text-xp-total">{xp}<small> / 100 XP</small></div>
              <div className="reboot-xp-label">
                  Total XP : {totalXP}
                </div>
              
            </div>
            <div className="reboot-xp-mark">{completedCount === tasks.length ? 'DAY CLEARED' : `${completedCount} / 6 MOVES`}</div>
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
                  data-testid={`button-task-${task.id}`}
                  onClick={() => toggleTask(task)}
                  style={{ animationDelay: `${index * 55 + 140}ms` }}
                  aria-pressed={isComplete}
                >
                  <span className="reboot-check" aria-hidden="true">{isComplete ? <Check size={15} strokeWidth={3} /> : <Circle size={10} strokeWidth={1.5} />}</span>
                  <span className="reboot-task-copy">
                    <span className="reboot-task-name">{task.name}</span>
                    <span className="reboot-task-caption"><TaskIcon size={10} style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }} />{task.caption}</span>
                  </span>
                  <span className="reboot-task-xp">+{task.xp} XP</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="reboot-card-grid" aria-label="Daily perspective">
          <article className="reboot-card reboot-card--mission" data-testid="card-todays-mission">
            <div className="reboot-card-label">Today's mission</div>
            <p className="reboot-mission">Envoyer 5 candidatures à des jobs étudiants.</p>
          </article>
          <article className="reboot-card reboot-card--future" data-testid="card-23-year-old-me">
            <div className="reboot-card-label">23-year-old me</div>
            <div className="reboot-future-lines">
              {['Sportif', 'Beau', 'Compétent', 'Libre'].map((line) => <div className="reboot-future-line" key={line}>{line}</div>)}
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
                data-testid={`button-nav-${item.label.toLowerCase()}`}
                onClick={() =>
                  setActivePage(item.label as 'Today' | 'Money' | 'Body' | 'Journal')
                }
              >
                <NavIcon size={16} strokeWidth={selected ? 2.3 : 1.7} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {notice && <div className="reboot-toast" role="status" data-testid="status-notice"><Sparkles size={13} />{notice}</div>}
    </main>
  );
}
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
export default App;
