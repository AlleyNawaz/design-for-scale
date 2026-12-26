import { useEffect, useRef } from 'react';
import { IDLE_TIMEOUT_MS } from '@/domain/learning/study-sessions';
import { useLearning } from '@/state/learning-store';

/**
 * Optional active-time tracker. Hidden tabs and idle periods are not counted.
 * This does not measure attention or understanding.
 */
export function StudySessionTracker({ lessonId }: { lessonId: string | null }) {
  const {
    learnerPreferences,
    startStudySession,
    tickStudySession,
    pauseStudySession,
    resumeStudySession,
    endStudySession,
  } = useLearning();
  const lastInteraction = useRef(Date.now());
  const lastTick = useRef(Date.now());

  useEffect(() => {
    if (!learnerPreferences.sessionTrackingEnabled || !lessonId) {
      endStudySession();
      return;
    }
    startStudySession(lessonId);
    lastInteraction.current = Date.now();
    lastTick.current = Date.now();

    const markActive = () => {
      lastInteraction.current = Date.now();
    };
    const onVisibility = () => {
      if (document.hidden) pauseStudySession();
      else {
        lastInteraction.current = Date.now();
        lastTick.current = Date.now();
        resumeStudySession();
      }
    };

    window.addEventListener('pointerdown', markActive);
    window.addEventListener('keydown', markActive);
    document.addEventListener('visibilitychange', onVisibility);

    const interval = window.setInterval(() => {
      const now = Date.now();
      const idle = now - lastInteraction.current > IDLE_TIMEOUT_MS;
      if (document.hidden || idle) {
        pauseStudySession();
        lastTick.current = now;
        return;
      }
      const delta = now - lastTick.current;
      lastTick.current = now;
      if (delta > 0 && delta < 15_000) tickStudySession(delta);
    }, 5000);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('keydown', markActive);
      document.removeEventListener('visibilitychange', onVisibility);
      endStudySession();
    };
  }, [
    lessonId,
    learnerPreferences.sessionTrackingEnabled,
    startStudySession,
    tickStudySession,
    pauseStudySession,
    resumeStudySession,
    endStudySession,
  ]);

  return null;
}
