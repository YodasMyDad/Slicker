/**
 * Arrows Module
 * Handles navigation arrows
 */

import type { Slick } from '../core/SlickComplete';
import * as DOM from '../utils/dom';
import { EventManager } from './events';

/**
 * Resolve an arrow option (HTML string, CSS selector, HTMLElement, or null)
 */
function resolveArrowElement(arrowOption: string | HTMLElement | null): {
  element: HTMLElement | null;
  isCreatedHTML: boolean;
} {
  if (!arrowOption) {
    return { element: null, isCreatedHTML: false };
  }
  if (typeof arrowOption === 'string') {
    if (DOM.isHTML(arrowOption)) {
      return { element: DOM.createElementFromHTML(arrowOption), isCreatedHTML: true };
    }
    return { element: DOM.getElement(arrowOption), isCreatedHTML: false };
  }
  if (arrowOption instanceof HTMLElement) {
    return { element: arrowOption, isCreatedHTML: false };
  }
  return { element: null, isCreatedHTML: false };
}

/**
 * Build navigation arrows
 */
export function buildArrows(this: Slick): void {
  const _ = this;

  if (_.options.arrows === true) {
    const prevResolved = resolveArrowElement(_.options.prevArrow);
    const nextResolved = resolveArrowElement(_.options.nextArrow);

    _.$prevArrow = prevResolved.element;
    _.$nextArrow = nextResolved.element;

    if (prevResolved.isCreatedHTML && _.$prevArrow) {
      DOM.setData(_.$prevArrow, 'slickCreatedArrow', true);
    }
    if (nextResolved.isCreatedHTML && _.$nextArrow) {
      DOM.setData(_.$nextArrow, 'slickCreatedArrow', true);
    }

    if (_.$prevArrow) DOM.addClass(_.$prevArrow, 'slick-arrow');
    if (_.$nextArrow) DOM.addClass(_.$nextArrow, 'slick-arrow');

    if (_.slideCount! > _.options.slidesToShow) {
      if (_.$prevArrow) {
        DOM.removeClass(_.$prevArrow, 'slick-hidden');
        DOM.removeAttributes(_.$prevArrow, 'aria-hidden', 'tabindex');
      }
      if (_.$nextArrow) {
        DOM.removeClass(_.$nextArrow, 'slick-hidden');
        DOM.removeAttributes(_.$nextArrow, 'aria-hidden', 'tabindex');
      }

      const appendTarget = typeof _.options.appendArrows === 'string'
        ? DOM.getElement(_.options.appendArrows)
        : (_.options.appendArrows as HTMLElement);

      if (prevResolved.isCreatedHTML && _.$prevArrow && appendTarget) {
        DOM.prepend(appendTarget, _.$prevArrow);
      }

      if (nextResolved.isCreatedHTML && _.$nextArrow && appendTarget) {
        DOM.append(appendTarget, _.$nextArrow);
      }

      if (_.options.infinite !== true && _.$prevArrow) {
        DOM.addClass(_.$prevArrow, 'slick-disabled');
        DOM.setAttributes(_.$prevArrow, { 'aria-disabled': 'true' });
      }
    } else {
      if (_.$prevArrow) {
        DOM.addClass(_.$prevArrow, 'slick-hidden');
        DOM.setAttributes(_.$prevArrow, {
          'aria-disabled': 'true',
          'tabindex': '-1'
        });
      }
      if (_.$nextArrow) {
        DOM.addClass(_.$nextArrow, 'slick-hidden');
        DOM.setAttributes(_.$nextArrow, {
          'aria-disabled': 'true',
          'tabindex': '-1'
        });
      }
    }
  }
}

/**
 * Update arrow states
 */
export function updateArrows(this: Slick): void {
  const _ = this;

  if (
    _.options.arrows === true &&
    _.slideCount! > _.options.slidesToShow &&
    !_.options.infinite
  ) {
    if (_.$prevArrow) {
      DOM.removeClass(_.$prevArrow, 'slick-disabled');
      DOM.setAttributes(_.$prevArrow, { 'aria-disabled': 'false' });
    }

    if (_.$nextArrow) {
      DOM.removeClass(_.$nextArrow, 'slick-disabled');
      DOM.setAttributes(_.$nextArrow, { 'aria-disabled': 'false' });
    }

    if (_.currentSlide === 0) {
      if (_.$prevArrow) {
        DOM.addClass(_.$prevArrow, 'slick-disabled');
        DOM.setAttributes(_.$prevArrow, { 'aria-disabled': 'true' });
      }
      if (_.$nextArrow) {
        DOM.removeClass(_.$nextArrow, 'slick-disabled');
        DOM.setAttributes(_.$nextArrow, { 'aria-disabled': 'false' });
      }
    } else if (
      _.currentSlide >= _.slideCount! - _.options.slidesToShow &&
      _.options.centerMode === false
    ) {
      if (_.$nextArrow) {
        DOM.addClass(_.$nextArrow, 'slick-disabled');
        DOM.setAttributes(_.$nextArrow, { 'aria-disabled': 'true' });
      }
      if (_.$prevArrow) {
        DOM.removeClass(_.$prevArrow, 'slick-disabled');
        DOM.setAttributes(_.$prevArrow, { 'aria-disabled': 'false' });
      }
    } else if (_.currentSlide >= _.slideCount! - 1 && _.options.centerMode === true) {
      if (_.$nextArrow) {
        DOM.addClass(_.$nextArrow, 'slick-disabled');
        DOM.setAttributes(_.$nextArrow, { 'aria-disabled': 'true' });
      }
      if (_.$prevArrow) {
        DOM.removeClass(_.$prevArrow, 'slick-disabled');
        DOM.setAttributes(_.$prevArrow, { 'aria-disabled': 'false' });
      }
    }
  }
}

/**
 * Initialize arrow events
 */
export function initArrowEvents(this: Slick): void {
  const _ = this;

  if (_.options.arrows === true && _.slideCount! > _.options.slidesToShow) {
    if (_.$prevArrow) {
      EventManager.off(_.$prevArrow, 'click.slick keydown.slick');
      EventManager.on(_.$prevArrow, 'click.slick', (event) => {
        (event as any).data = { message: 'previous' };
        _.boundChangeSlide(event, false);
      });
      if (_.options.accessibility === true) {
        EventManager.on(_.$prevArrow, 'keydown.slick', _.boundKeyHandler as EventListener);
      }
    }

    if (_.$nextArrow) {
      EventManager.off(_.$nextArrow, 'click.slick keydown.slick');
      EventManager.on(_.$nextArrow, 'click.slick', (event) => {
        (event as any).data = { message: 'next' };
        _.boundChangeSlide(event, false);
      });
      if (_.options.accessibility === true) {
        EventManager.on(_.$nextArrow, 'keydown.slick', _.boundKeyHandler as EventListener);
      }
    }
  }
}
