import { useMemo, useState } from 'react';

type Exercise = {
  name: string;
  target: string;
};

type Workout = {
  name: string;
  focus: string;
  exercises: Exercise[];
};

const workouts: Workout[] = [
  {
    name: 'PULL',
    focus: 'Dos + biceps',
    exercises: [
      { name: 'Tractions pronation', target: '5 × 4' },
      { name: 'Chin-ups', target: '4 × 4' },
      { name: 'Négatives chin-up', target: '3 × 3 · descente 5 sec' },
      { name: 'Scapular pull-ups', target: '3 × 8' },
      { name: 'Dead hang', target: '2 × 30-45 sec' },
      { name: 'Curl sac à dos', target: '3 × 12-15' },
    ],
  },
  {
    name: 'PUSH',
    focus: 'Pecs + épaules + triceps',
    exercises: [
      { name: 'Pompes', target: '4 × 10' },
      { name: 'Pompes serrées', target: '3 × 8' },
      { name: 'Pike push-ups', target: '4 × 6' },
      { name: 'Pompes pieds surélevés', target: '3 × 8' },
      { name: 'Élévations latérales', target: '4 × 15-20' },
      { name: 'Extension triceps', target: '3 × 12-15' },
    ],
  },
  {
    name: 'LEGS',
    focus: 'Jambes + physique',
    exercises: [
      { name: 'Bulgarian split squat', target: '4 × 10 / jambe' },
      { name: 'Squats lents', target: '4 × 15' },
      { name: 'Fentes arrière', target: '3 × 10 / jambe' },
      { name: 'Hip thrust une jambe', target: '3 × 12 / jambe' },
      { name: 'Mollets une jambe', target: '4 × 15-20' },
      { name: 'Side plank', target: '3 × 20-30 sec / côté' },
    ],
  },
  {
    name: 'STREET',
    focus: 'Volume + capacité de travail',
    exercises: [
      { name: 'Tractions', target: '4 reps' },
      { name: 'Pompes', target: '10 reps' },
      { name: 'Squats', target: '15 reps' },
      { name: 'Chin-ups', target: '3 reps' },
      { name: 'Pompes serrées', target: '8 reps' },
    ],
  },
];

type BodyProps = {
  onBack: () => void;
  onWorkoutComplete?: () => void;
};

export default function Body({ onBack, onWorkoutComplete }: BodyProps) {
  const [workoutIndex, setWorkoutIndex] = useState(() => {
    const saved = localStorage.getItem('reboot-body-workout-index');
    return saved ? Number(saved) : 0;
  });

  const [completed, setCompleted] = useState<string[]>(() => {
    const saved = localStorage.getItem('reboot-body-completed');
    return saved ? JSON.parse(saved) : [];
  });

  const [weight, setWeight] = useState(() => {
    return localStorage.getItem('reboot-body-weight') || '63';
  });

  const [pullupMax, setPullupMax] = useState(() => {
    return localStorage.getItem('reboot-body-pullup-max') || '8';
  });

  const [pushupMax, setPushupMax] = useState(() => {
    return localStorage.getItem('reboot-body-pushup-max') || '20';
  });

  const workout = workouts[workoutIndex];

  const progress = useMemo(() => {
    return Math.round((completed.length / workout.exercises.length) * 100);
  }, [completed, workout]);

  const toggleExercise = (name: string) => {
    const next = completed.includes(name)
      ? completed.filter((item) => item !== name)
      : [...completed, name];

    setCompleted(next);
    localStorage.setItem('reboot-body-completed', JSON.stringify(next));
  };

  const nextWorkout = () => {
    if (completed.length === workout.exercises.length) {
      onWorkoutComplete?.();
    }
    const next = (workoutIndex + 1) % workouts.length;
    setWorkoutIndex(next);
    setCompleted([]);
    localStorage.setItem('reboot-body-workout-index', String(next));
    localStorage.setItem('reboot-body-completed', JSON.stringify([]));
  };

  const saveStats = () => {
    localStorage.setItem('reboot-body-weight', weight);
    localStorage.setItem('reboot-body-pullup-max', pullupMax);
    localStorage.setItem('reboot-body-pushup-max', pushupMax);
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
          <span className="reboot-day">BODY QUEST</span>

          <h1 className="reboot-title">
            BUILD THE
            <br />
            <em>BODY.</em>
          </h1>

          <p className="reboot-subtitle">
            30 jours pour retrouver ta force, ton volume et ton niveau street.
          </p>
        </section>

        <section className="reboot-card-grid">
          <article className="reboot-card">
            <div className="reboot-card-label">Poids</div>
            <input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              onBlur={saveStats}
            />
            <div className="reboot-task-caption">kg</div>
          </article>

          <article className="reboot-card">
            <div className="reboot-card-label">Max tractions</div>
            <input
              value={pullupMax}
              onChange={(e) => setPullupMax(e.target.value)}
              onBlur={saveStats}
            />
          </article>

          <article className="reboot-card">
            <div className="reboot-card-label">Max pompes</div>
            <input
              value={pushupMax}
              onChange={(e) => setPushupMax(e.target.value)}
              onBlur={saveStats}
            />
          </article>
        </section>

        <section className="reboot-xp">
          <div className="reboot-xp-label">Today's workout</div>

          <div className="reboot-xp-number">
            {workout.name}
            <small> · {workout.focus}</small>
          </div>

          <div className="reboot-progress">
            <span style={{ width: `${progress}%` }} />
          </div>

          <div className="reboot-xp-mark">
            {completed.length} / {workout.exercises.length} exercices
          </div>
        </section>

        <section>
          <div className="reboot-section-head">
            <h2 className="reboot-section-title">SESSION</h2>
            <span className="reboot-section-meta">reps propres</span>
          </div>

          <div className="reboot-task-list">
            {workout.exercises.map((exercise) => {
              const done = completed.includes(exercise.name);

              return (
                <button
                  type="button"
                  key={exercise.name}
                  className="reboot-task"
                  data-complete={done}
                  onClick={() => toggleExercise(exercise.name)}
                >
                  <span className="reboot-task-copy">
                    <span className="reboot-task-name">
                      {exercise.name}
                    </span>

                    <span className="reboot-task-caption">
                      {exercise.target}
                    </span>
                  </span>

                  <span className="reboot-task-xp">
                    {done ? '✓' : '○'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="reboot-card">
          <div className="reboot-card-label">Progression</div>

          <p className="reboot-mission">
            Tractions : 8 → 10 → 12 → 15
          </p>

          <p className="reboot-mission">
            Pompes : 20 → 25 → 30 → 35+
          </p>
        </section>

        <button
          type="button"
          onClick={nextWorkout}
          style={{ marginTop: 24, width: '100%' }}
        >
          SÉANCE TERMINÉE · SUIVANTE →
        </button>
      </div>
    </main>
  );
}