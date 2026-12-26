/** Structured exercises use IDs such as `ex-les001-1` for `LES-001`. */
export function lessonIdFromExerciseId(exerciseId: string): string | null {
  const match = /^ex-les(\d{3})(?:-|$)/i.exec(exerciseId.trim());
  if (!match) return null;
  return `LES-${match[1]}`;
}

export function exerciseCompletedForLesson(lessonId: string, completedExercises: string[]): boolean {
  return completedExercises.some((exerciseId) => lessonIdFromExerciseId(exerciseId) === lessonId);
}

export function structuredExerciseCount(completedExercises: string[]): number {
  return completedExercises.filter((exerciseId) => lessonIdFromExerciseId(exerciseId) !== null).length;
}
