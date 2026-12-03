/**
 * Dots Module
 * Handles pagination dots
 */

import type { Slick } from '../core/SlickComplete';
import * as DOM from '../utils/dom';
import { EventManager } from './events';

/**
 * Build pagination dots
 */
export function buildDots(this: Slick): void {
  const _ = this;

  if (_.options.dots === true && _.slideCount! > _.options.slidesToShow) {
    DOM.addClass(_.$slider, 'slick-dotted');

    const dot = document.createElement('ul');
    DOM.addClass(dot, _.options.dotsClass);

    const dotCount = _.getDotCount();

    for (let i = 0; i <= dotCount; i += 1) {
      const li = document.createElement('li');
      const pagingResult = _.options.customPaging.call(this, _, i);
      if (typeof pagingResult === 'string') {
        const el = DOM.createElementFromHTML(pagingResult);
        if (el) {
          li.appendChild(el);
        } else {
          li.innerHTML = pagingResult;
        }
      } else if (pagingResult instanceof Node) {
        li.appendChild(pagingResult);
      }
      dot.appendChild(li);
    }

    const appendTarget = typeof _.options.appendDots === 'string'
      ? DOM.getElement(_.options.appendDots)
      : (_.options.appendDots as HTMLElement);

    if (appendTarget) {
      appendTarget.appendChild(dot);
    }
    _.$dots = dot;

    const firstDot = DOM.findOne(_.$dots, 'li');
    if (firstDot) {
      DOM.addClass(firstDot, 'slick-active');
    }
  }
}

/**
 * Update dots
 */
export function updateDots(this: Slick): void {
  const _ = this;

  if (_.$dots !== null) {
    const dots = DOM.find(_.$dots, 'li');
    dots.forEach(dot => {
      DOM.removeClass(dot, 'slick-active');
      if (_.options.accessibility === true) {
        const btn = DOM.findOne(dot, 'button');
        if (btn) {
          DOM.setAttributes(btn, { 'aria-selected': 'false', 'tabindex': '-1' });
        }
      }
    });

    if (dots.length === 0) return;

    const slidesToScroll = Math.max(1, _.options.slidesToScroll);
    const activeDotIndex = Math.min(
      Math.floor(_.currentSlide / slidesToScroll),
      dots.length - 1
    );
    if (dots[activeDotIndex]) {
      DOM.addClass(dots[activeDotIndex], 'slick-active');
      if (_.options.accessibility === true) {
        const activeBtn = DOM.findOne(dots[activeDotIndex], 'button');
        if (activeBtn) {
          DOM.setAttributes(activeBtn, { 'aria-selected': 'true', 'tabindex': '0' });
        }
      }
    }
  }
}

/**
 * Get dot count (0-based max dot index, matching Slick)
 */
export function getDotCount(this: Slick): number {
  const _ = this;

  const slidesToScroll = Math.max(1, _.options.slidesToScroll);
  const slidesToShow = Math.max(1, _.options.slidesToShow);
  const slideCount = _.slideCount || 0;

  if (slideCount === 0) return 0;

  let breakPoint = 0;
  let counter = 0;
  let pagerQty = 0;

  if (_.options.infinite === true) {
    if (slideCount <= slidesToShow) {
      ++pagerQty;
    } else {
      while (breakPoint < slideCount) {
        ++pagerQty;
        breakPoint = counter + slidesToScroll;
        counter += slidesToScroll <= slidesToShow ? slidesToScroll : slidesToShow;
      }
    }
  } else if (_.options.centerMode === true) {
    pagerQty = slideCount;
  } else if (!_.options.asNavFor) {
    pagerQty = 1 + Math.ceil(Math.max(0, slideCount - slidesToShow) / slidesToScroll);
  } else {
    while (breakPoint < slideCount) {
      ++pagerQty;
      breakPoint = counter + slidesToScroll;
      counter += slidesToScroll <= slidesToShow ? slidesToScroll : slidesToShow;
    }
  }

  return Math.max(0, pagerQty - 1);
}

/**
 * Initialize dot events
 */
export function initDotEvents(this: Slick): void {
  const _ = this;

  if (!_.$dots) return;

  if (_.options.dots === true && _.slideCount! > _.options.slidesToShow) {
    EventManager.off(_.$dots, 'click.slick keydown.slick');
    EventManager.delegate(_.$dots, 'click.slick', 'li', (event, target) => {
      event.preventDefault();
      // Each dot represents a full "page" jump, mapping the dot index to the slide index
      const pageIndex = DOM.index(target);
      const slideIndex = pageIndex * _.options.slidesToScroll;
      (event as any).data = { message: 'index', index: slideIndex };
      _.boundChangeSlide(event);
    });

    if (_.options.accessibility === true) {
      EventManager.on(_.$dots, 'keydown.slick', _.boundKeyHandler as EventListener);
    }
  }

  if (
    _.options.dots === true &&
    _.options.pauseOnDotsHover === true &&
    _.slideCount! > _.options.slidesToShow
  ) {
    // Bind directly on each <li> since mouseenter/mouseleave do not bubble
    const dotItems = DOM.find(_.$dots, 'li');
    dotItems.forEach(li => {
      EventManager.off(li, 'mouseenter.slick mouseleave.slick');
      EventManager.on(li, 'mouseenter.slick', () => {
        _.interrupt(true);
      });
      EventManager.on(li, 'mouseleave.slick', () => {
        _.interrupt(false);
      });
    });
  }
}

/**
 * Interrupt autoplay
 */
export function interrupt(this: Slick, toggle: boolean): void {
  const _ = this;

  _.interrupted = toggle;
  if (!toggle && _.options.autoplay && !_.paused) {
    _.autoPlay();
  }
}
