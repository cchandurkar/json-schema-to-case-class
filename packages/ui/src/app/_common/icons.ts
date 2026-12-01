import type { IconNode } from 'lucide';
import { siGithub, siNpm } from 'simple-icons';
import {
  Check, ChevronDown, ChevronRight, CircleAlert, CircleCheck, Copy, Download, Ellipsis,
  CircleQuestionMark, Eraser, IndentDecrease, IndentIncrease, Link, LoaderCircle, Moon, PanelLeftClose,
  PanelLeftOpen, Sun, TriangleAlert, Upload, X
} from 'lucide';

/** The icons the app uses, drawn from Lucide so they share one stroke and weight. */
export const ICONS = {
  check: Check,
  chevronDown: ChevronDown,
  chevronRight: ChevronRight,
  error: CircleAlert,
  ok: CircleCheck,
  copy: Copy,
  help: CircleQuestionMark,
  download: Download,
  more: Ellipsis,
  eraser: Eraser,
  indent: IndentIncrease,
  minify: IndentDecrease,
  link: Link,
  spinner: LoaderCircle,
  moon: Moon,
  sun: Sun,
  panelClose: PanelLeftClose,
  panelOpen: PanelLeftOpen,
  warning: TriangleAlert,
  upload: Upload,
  close: X
} as const;

/** Brand logos from Simple Icons (CC0). They are filled glyphs, so draw them with `<app-icon [filled]="true">`. */
export const BRAND_ICONS: Record<'github' | 'npm', IconNode> = {
  github: [['path', { d: siGithub.path }]],
  npm: [['path', { d: siNpm.path }]]
};
