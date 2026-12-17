import { FOCUSED_VISUALS } from './focused-visuals';

export interface VisualNode {
  id: string;
  title: string;
  detail: string;
  column: number;
  row: number;
}
export interface VisualEdge { from: string; to: string; label: string; dashed?: boolean }
export interface LessonVisual {
  title: string;
  caption: string;
  nodes: VisualNode[];
  edges: VisualEdge[];
}

// Focused editions define an authored concept map per objectiveKey in FOCUSED_VISUALS.
export const LESSON_VISUALS: Record<string, LessonVisual> = FOCUSED_VISUALS;
