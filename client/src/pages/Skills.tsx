import { useEffect, useState } from 'react';
import { Check, CircleAlert, CircleCheck, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import { Button, EmptyState, Sheet, Skeleton, useConfirm, useToast } from '../components/ui';
import '../styles/pagekit.css';
import '../styles/skillspage.css';

interface Skill {
  id: number;
  name: string;
  category: string;
}

interface UserSkill {
  id: number;
  verified: boolean;
  score: number | null;
  skill: Skill;
}

interface Question {
  id: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

interface Result {
  score: number;
  passed: boolean;
  correct: number;
  total: number;
}

const PASS_MARK = 70;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

export default function Skills() {
  const { user } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();

  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [mySkills, setMySkills] = useState<UserSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<number | null>(null);

  const [testSkill, setTestSkill] = useState<UserSkill | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loadingQ, setLoadingQ] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const isFresher = user?.role === 'FRESHER';

  useEffect(() => {
    if (!isFresher) {
      setLoading(false);
      return;
    }
    Promise.all([api.get('/skills'), api.get('/skills/my')])
      .then(([all, mine]) => {
        setAllSkills((all.data as { skills: Skill[] }).skills);
        setMySkills((mine.data as { skills: UserSkill[] }).skills);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isFresher]);

  const addSkill = async (skillId: number) => {
    setAddingId(skillId);
    try {
      const res = await api.post('/skills/add', { skillId });
      const added = (res.data as { skill: UserSkill }).skill;
      setMySkills(prev => [added, ...prev]);
      toast.success(`${added.skill.name} added. Take the test to verify it.`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not add the skill.');
    } finally {
      setAddingId(null);
    }
  };

  const removeSkill = async (us: UserSkill) => {
    const ok = await confirm({
      title: `Remove ${us.skill.name}?`,
      message: us.verified
        ? 'You will lose its verified status and would need to pass the test again.'
        : 'You can add it again whenever you like.',
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/skills/${us.id}`);
      setMySkills(prev => prev.filter(s => s.id !== us.id));
      toast.success('Skill removed.');
    } catch {
      toast.error('Could not remove the skill.');
    }
  };

  const loadQuestions = async (us: UserSkill) => {
    setLoadingQ(true);
    try {
      const res = await api.get(`/skills/${us.skill.id}/questions`);
      setQuestions((res.data as { questions: Question[] }).questions);
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not load the test.');
      return false;
    } finally {
      setLoadingQ(false);
    }
  };

  const startTest = async (us: UserSkill) => {
    setTestSkill(us);
    setQIndex(0);
    setAnswers({});
    setResult(null);
    setQuestions([]);
    const ok = await loadQuestions(us);
    if (!ok) setTestSkill(null);
  };

  const retry = () => {
    setQIndex(0);
    setAnswers({});
    setResult(null);
  };

  const closeTest = () => {
    if (!submitting) setTestSkill(null);
  };

  const submit = async () => {
    if (!testSkill) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/skills/${testSkill.skill.id}/assess`, { answers });
      const data = res.data as Result;
      setResult(data);
      setMySkills(prev =>
        prev.map(s => (s.id === testSkill.id ? { ...s, score: data.score, verified: data.passed } : s))
      );
      if (data.passed) toast.success(`${testSkill.skill.name} verified!`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not submit your answers.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isFresher) {
    return (
      <PageLayout>
        <div className="pk-page">
          <EmptyState
            icon={<ShieldCheck size={28} />}
            title="Skill verification is for freshers"
            description="Freshers take short tests to earn verified marks that clients can trust."
          />
        </div>
      </PageLayout>
    );
  }

  const myIds = new Set(mySkills.map(s => s.skill.id));
  const available = allSkills.filter(s => !myIds.has(s.id));
  const groups = available.reduce<Record<string, Skill[]>>((acc, s) => {
    (acc[s.category] ||= []).push(s);
    return acc;
  }, {});
  const verifiedCount = mySkills.filter(s => s.verified).length;
  const pct = mySkills.length ? Math.round((verifiedCount / mySkills.length) * 100) : 0;

  const current = questions[qIndex];
  const optionText = (q: Question) => ({ A: q.optionA, B: q.optionB, C: q.optionC, D: q.optionD });
  const isLast = qIndex === questions.length - 1;

  return (
    <PageLayout>
      <div className="pk-page">
        <div className="pk-header">
          <div>
            <h1 className="pk-title">Skills</h1>
            <p className="pk-subtitle">
              Add the skills you have, then pass a short test ({PASS_MARK}% to pass) to earn a verified mark.
            </p>
          </div>
        </div>

        {loading ? (
          <Skeleton height={120} radius={20} />
        ) : (
          <>
            <div className="pk-card pk-summary">
              <div className="pk-summary-main">
                <div className="pk-summary-title">
                  {verifiedCount} of {mySkills.length} skill{mySkills.length === 1 ? '' : 's'} verified
                </div>
                <div className="pk-summary-sub">
                  Verified skills show a green check on your Career Passport.
                </div>
                <div className="pk-bar"><div className="pk-bar-fill" style={{ width: `${pct}%` }} /></div>
              </div>
              <div className="pk-summary-num">{pct}%</div>
            </div>

            <section className="pk-section">
              <div className="pk-section-title">
                Your skills <span className="pk-count">{mySkills.length}</span>
              </div>
              {mySkills.length === 0 ? (
                <div className="pk-card">
                  <EmptyState
                    icon={<ShieldCheck size={28} />}
                    title="No skills added yet"
                    description="Pick a skill below to get started."
                  />
                </div>
              ) : (
                <div className="sk-grid">
                  {mySkills.map(us => (
                    <article key={us.id} className={`pk-card sk-card${us.verified ? ' verified' : ''}`}>
                      <div className="sk-card-top">
                        <div>
                          <div className="sk-name">{us.skill.name}</div>
                          <div className="sk-cat">{us.skill.category}</div>
                        </div>
                        {us.verified ? (
                          <span className="sk-status ok"><Check size={12} strokeWidth={3} aria-hidden="true" /> Verified</span>
                        ) : (
                          <span className="sk-status no">Not verified</span>
                        )}
                      </div>
                      {!us.verified && us.score !== null && (
                        <div className="sk-score">Last score {us.score}%. You need {PASS_MARK}%.</div>
                      )}
                      <div className="sk-actions">
                        {!us.verified && (
                          <Button size="sm" onClick={() => startTest(us)}>
                            {us.score !== null ? 'Retake test' : 'Take test'}
                          </Button>
                        )}
                        <button
                          type="button"
                          className="pk-icon-btn danger"
                          onClick={() => removeSkill(us)}
                          aria-label={`Remove ${us.skill.name}`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="pk-section">
              <div className="pk-section-title">
                Add skills <span className="pk-count">{available.length} available</span>
              </div>
              {available.length === 0 ? (
                <div className="sk-score">You've added every available skill. More are coming.</div>
              ) : (
                Object.entries(groups).map(([category, skills]) => (
                  <div key={category} className="sk-group">
                    <div className="sk-group-label">{category}</div>
                    <div className="sk-add-list">
                      {skills.map(s => (
                        <button
                          key={s.id}
                          type="button"
                          className="sk-add"
                          disabled={addingId === s.id}
                          onClick={() => addSkill(s.id)}
                        >
                          <Plus size={14} aria-hidden="true" /> {s.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {testSkill && (
          <Sheet
            title={`${testSkill.skill.name} test`}
            subtitle={
              result || !questions.length
                ? undefined
                : `Question ${qIndex + 1} of ${questions.length}`
            }
            onClose={closeTest}
            footer={
              result ? (
                result.passed ? (
                  <Button onClick={closeTest}>Done</Button>
                ) : (
                  <>
                    <Button variant="secondary" onClick={closeTest}>Close</Button>
                    <Button onClick={retry}>Try again</Button>
                  </>
                )
              ) : (
                <>
                  <Button variant="secondary" disabled={qIndex === 0 || loadingQ} onClick={() => setQIndex(i => i - 1)}>
                    Back
                  </Button>
                  {isLast ? (
                    <Button
                      loading={submitting}
                      disabled={!current || Object.keys(answers).length < questions.length}
                      onClick={submit}
                    >
                      Submit answers
                    </Button>
                  ) : (
                    <Button disabled={!current || !answers[current.id]} onClick={() => setQIndex(i => i + 1)}>
                      Next
                    </Button>
                  )}
                </>
              )
            }
          >
            {loadingQ || !questions.length ? (
              <Skeleton height={160} radius={16} />
            ) : result ? (
              <div className="sk-result">
                <div className={`sk-result-icon ${result.passed ? 'pass' : 'fail'}`}>
                  {result.passed ? <CircleCheck size={32} aria-hidden="true" /> : <CircleAlert size={32} aria-hidden="true" />}
                </div>
                <div className="sk-result-score">{result.score}%</div>
                <div className="sk-result-title">
                  {result.passed ? `${testSkill.skill.name} verified` : 'Not quite there yet'}
                </div>
                <div className="sk-result-text">
                  You answered {result.correct} of {result.total} correctly.{' '}
                  {result.passed
                    ? 'The verified mark now shows on your Career Passport.'
                    : `You need ${PASS_MARK}% to pass. Review the topic and try again whenever you're ready.`}
                </div>
              </div>
            ) : current ? (
              <>
                <div className="sk-progress">
                  <div className="sk-progress-fill" style={{ width: `${((qIndex + 1) / questions.length) * 100}%` }} />
                </div>
                <div className="sk-question">{current.question}</div>
                <div className="sk-options" role="radiogroup" aria-label="Answer options">
                  {LETTERS.map(letter => (
                    <button
                      key={letter}
                      type="button"
                      role="radio"
                      aria-checked={answers[current.id] === letter}
                      className={`sk-option${answers[current.id] === letter ? ' selected' : ''}`}
                      onClick={() => setAnswers(prev => ({ ...prev, [current.id]: letter }))}
                    >
                      <span className="sk-letter">{letter}</span>
                      <span>{optionText(current)[letter]}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </Sheet>
        )}
      </div>
    </PageLayout>
  );
}