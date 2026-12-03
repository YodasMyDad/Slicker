/**
 * Keyboard Module
 * Handles keyboard navigation
 */

import type { Slick } from '../core/SlickComplete';

/**
 * Keyboard event handler
 */
export function keyHandler(this: Slick, event: KeyboardEvent): void {
  const _ = this;

  if (_.unslicked || _.options.accessibility !== true) {
    return;
  }

  const target = event.target as HTMLElement | null;

  // Don't slide if cursor is inside form fields or editable elements
  if (
    target &&
    ((target.tagName && /^(TEXTAREA|INPUT|SELECT)$/.test(target.tagName)) ||
      target.isContentEditable)
  ) {
    return;
  }

  const isLeft = event.key === 'ArrowLeft' || event.keyCode === 37;
  const isRight = event.key === 'ArrowRight' || event.keyCode === 39;

  if (isLeft) {
    const message = _.options.rtl === true ? 'next' : 'previous';
    (event as any).data = { message };
    _.changeSlide(event, false);
  } else if (isRight) {
    const message = _.options.rtl === true ? 'previous' : 'next';
    (event as any).data = { message };
    _.changeSlide(event, false);
  }
}
