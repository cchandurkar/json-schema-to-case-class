import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { IconNode } from 'lucide';

/** Renders a Lucide icon (a plain array of SVG elements) with a consistent stroke. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[style.width.px]': 'size()', '[style.height.px]': 'size()' },
  styles: [':host { display: inline-flex; flex: none; } svg { width: 100%; height: 100%; }'],
  template: `
    <svg viewBox="0 0 24 24" [attr.fill]="filled() ? 'currentColor' : 'none'" [attr.stroke]="filled() ? 'none' : 'currentColor'" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      @for (node of nodes(); track $index) {
        @switch (node[0]) {
          @case ('path') { <svg:path [attr.d]="node[1]['d']" /> }
          @case ('rect') { <svg:rect [attr.x]="node[1]['x']" [attr.y]="node[1]['y']" [attr.width]="node[1]['width']" [attr.height]="node[1]['height']" [attr.rx]="node[1]['rx']" [attr.ry]="node[1]['ry']" /> }
          @case ('circle') { <svg:circle [attr.cx]="node[1]['cx']" [attr.cy]="node[1]['cy']" [attr.r]="node[1]['r']" /> }
          @case ('line') { <svg:line [attr.x1]="node[1]['x1']" [attr.y1]="node[1]['y1']" [attr.x2]="node[1]['x2']" [attr.y2]="node[1]['y2']" /> }
          @case ('polyline') { <svg:polyline [attr.points]="node[1]['points']" /> }
          @case ('polygon') { <svg:polygon [attr.points]="node[1]['points']" /> }
          @case ('ellipse') { <svg:ellipse [attr.cx]="node[1]['cx']" [attr.cy]="node[1]['cy']" [attr.rx]="node[1]['rx']" [attr.ry]="node[1]['ry']" /> }
        }
      }
    </svg>
  `
})
export class IconComponent {
  readonly icon = input.required<IconNode>();
  readonly size = input(16);
  /** Draw as a solid glyph (brand logos) instead of a stroked outline. */
  readonly filled = input(false);
  protected readonly nodes = computed(() => this.icon());
}
