import { wcagContrastRatio } from '@/domain/testing-sim-engines';

export interface A11yDefect {
  id: string;
  title: string;
  present: boolean;
  howToFind: string;
}

export function auditSampleInterface(options: {
  labeled: boolean;
  contrastOk: boolean;
  keyboardReachable: boolean;
  headingOrderOk: boolean;
  imageAlt: boolean;
  focusVisible: boolean;
}): { defects: A11yDefect[]; remaining: number; contrast: ReturnType<typeof wcagContrastRatio> } {
  const contrast = wcagContrastRatio(options.contrastOk ? [18, 24, 38] : [175, 175, 175], [255, 255, 255]);
  const defects: A11yDefect[] = [
    { id: 'label', title: 'Missing label', present: !options.labeled, howToFind: 'Inspect the email field and confirm a visible label is associated with the input.' },
    { id: 'contrast', title: 'Poor contrast', present: !contrast.passesAA, howToFind: 'Measure text contrast against the background. AA body text needs 4.5:1.' },
    { id: 'keyboard', title: 'Keyboard navigation problem', present: !options.keyboardReachable, howToFind: 'Use Tab only and confirm every control can be reached and activated.' },
    { id: 'heading', title: 'Incorrect heading structure', present: !options.headingOrderOk, howToFind: 'Check that headings move from h1 to h2 without skipping a level for styling.' },
    { id: 'alt', title: 'Missing alternative text', present: !options.imageAlt, howToFind: 'Inspect informative images and confirm they have alternative text.' },
    { id: 'focus', title: 'Focus issue', present: !options.focusVisible, howToFind: 'Move focus with the keyboard and confirm the focused control is visible.' },
  ];
  return { defects, remaining: defects.filter((item) => item.present).length, contrast };
}
