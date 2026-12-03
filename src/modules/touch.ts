/**
 * Touch/Swipe Module
 * Handles touch and mouse swipe interactions
 */

import type { Slick } from '../core/SlickComplete';
import * as DOM from '../utils/dom';
import { EventManager } from './events';

/**
 * Swipe handler (main dispatcher)
 */
export function swipeHandler(this: Slick, event: Event): void {
  const _ = this;

  if (_.unslicked) {
    return;
  }

  if (!_.options.swipe) {
    return;
  } else if (_.options.draggable === false && event.type.indexOf('mouse') !== -1) {
    return;
  }

  const originalEvent = (event as any).originalEvent || event;
  const touches = originalEvent.touches;

  _.touchObject.fingerCount = touches !== undefined ? touches.length : 1;
  _.touchObject.minSwipe = (_.listWidth || 0) / _.options.touchThreshold;

  if (_.options.verticalSwiping === true) {
    _.touchObject.minSwipe = (_.listHeight || 0) / _.options.touchThreshold;
  }

  const actionData = (event as any).data?.action || (event as any).action;

  switch (actionData) {
    case 'start':
      _.swipeStart(event);
      break;
    case 'move':
      _.swipeMove(event);
      break;
    case 'end':
      _.swipeEnd(event);
      break;
  }
}

/**
 * Swipe start
 */
export function swipeStart(this: Slick, event: Event): void | false {
  const _ = this;

  const originalEvent = (event as any).originalEvent || event;
  const touches = originalEvent.touches;

  // Ignore non-primary mouse buttons (e.g. right-click context menu)
  if (touches === undefined && (event as MouseEvent).button !== 0) {
    return;
  }

  if (_.touchObject.fingerCount !== 1 || _.slideCount! <= _.options.slidesToShow) {
    _.touchObject = {};
    return;
  }

  _.interrupted = true;

  if (touches !== undefined) {
    _.touchObject.startX = _.touchObject.curX = touches[0].pageX;
    _.touchObject.startY = _.touchObject.curY = touches[0].pageY;
  } else {
    _.touchObject.startX = _.touchObject.curX = (event as MouseEvent).clientX;
    _.touchObject.startY = _.touchObject.curY = (event as MouseEvent).clientY;
  }

  _.dragging = true;
  DOM.addClass(_.$list, 'dragging');
}

/**
 * Swipe move
 */
export function swipeMove(this: Slick, event: Event): void | false {
  const _ = this;

  const originalEvent = (event as any).originalEvent || event;
  const touches = originalEvent.touches;

  if (!_.dragging || _.scrolling || (touches && touches.length !== 1)) {
    return;
  }

  const curLeft = _.getLeft(_.currentSlide);

  if (touches !== undefined) {
    _.touchObject.curX = touches[0].pageX;
    _.touchObject.curY = touches[0].pageY;
  } else {
    _.touchObject.curX = (event as MouseEvent).clientX;
    _.touchObject.curY = (event as MouseEvent).clientY;
  }

  _.touchObject.swipeLength = Math.round(
    Math.abs((_.touchObject.curX || 0) - (_.touchObject.startX || 0))
  );

  const verticalSwipeLength = Math.round(
    Math.abs((_.touchObject.curY || 0) - (_.touchObject.startY || 0))
  );

  if (!_.options.verticalSwiping && !_.swiping && verticalSwipeLength > 4) {
    _.scrolling = true;
    return;
  }

  if (_.options.verticalSwiping === true) {
    _.touchObject.swipeLength = verticalSwipeLength;
  }

  const swipeDirection = _.swipeDirection();

  if (originalEvent !== undefined && (_.touchObject.swipeLength || 0) > 4) {
    _.swiping = true;
    if (event.cancelable) {
      event.preventDefault();
    }
  }

  let positionOffset: number;
  if (_.options.verticalSwiping === true) {
    positionOffset = (_.touchObject.curY || 0) > (_.touchObject.startY || 0) ? 1 : -1;
  } else {
    positionOffset =
      (_.options.rtl === false ? 1 : -1) *
      ((_.touchObject.curX || 0) > (_.touchObject.startX || 0) ? 1 : -1);
  }

  let visualSwipeLength = _.touchObject.swipeLength || 0;
  _.touchObject.edgeHit = false;

  if (_.options.infinite === false) {
    const maxSlide = _.options.centerMode
      ? _.slideCount! - 1
      : _.getDotCount() * _.options.slidesToScroll;

    const hitStartEdge = _.options.verticalSwiping
      ? _.currentSlide === 0 && swipeDirection === 'up'
      : _.currentSlide === 0 && swipeDirection === 'right';

    const hitEndEdge = _.options.verticalSwiping
      ? _.currentSlide >= maxSlide && swipeDirection === 'down'
      : _.currentSlide >= maxSlide && swipeDirection === 'left';

    if (hitStartEdge || hitEndEdge) {
      visualSwipeLength = visualSwipeLength * _.options.edgeFriction;
      _.touchObject.edgeHit = true;
    }
  }

  if (_.options.verticalSwiping === true) {
    _.swipeLeft = curLeft + visualSwipeLength * positionOffset;
  } else if (_.options.vertical === false) {
    _.swipeLeft = curLeft + visualSwipeLength * positionOffset;
  } else {
    const listWidth = _.listWidth || 1;
    _.swipeLeft = curLeft + visualSwipeLength * (DOM.height(_.$list!) / listWidth) * positionOffset;
  }

  if (_.options.fade === true || _.options.touchMove === false) {
    return;
  }

  if (_.animating === true) {
    _.swipeLeft = null;
    return;
  }

  _.setCSS(_.swipeLeft);
}

/**
 * Swipe end
 */
export function swipeEnd(this: Slick, _event: Event): void {
  const _ = this;

  if (!_.dragging && !_.scrolling) {
    return;
  }

  _.dragging = false;
  _.swiping = false;
  DOM.removeClass(_.$list, 'dragging');

  if (_.scrolling) {
    _.scrolling = false;
    _.interrupted = false;
    _.touchObject = {};
    return;
  }

  _.interrupted = false;
  _.shouldClick = (_.touchObject.swipeLength || 0) > 10 ? false : true;

  if (_.touchObject.curX === undefined) {
    _.touchObject = {};
    return;
  }

  const direction = _.swipeDirection();

  if (_.touchObject.edgeHit === true) {
    EventManager.trigger(_.$slider, 'edge', [_, direction]);
  }

  if ((_.touchObject.swipeLength || 0) >= (_.touchObject.minSwipe || 0)) {
    let slideCount: number;

    switch (direction) {
      case 'left':
      case 'down':
        slideCount = _.options.swipeToSlide
          ? _.checkNavigable(_.currentSlide + _.getSlideCount())
          : _.currentSlide + _.getSlideCount();
        _.currentDirection = 0;
        break;

      case 'right':
      case 'up':
        slideCount = _.options.swipeToSlide
          ? _.checkNavigable(_.currentSlide - _.getSlideCount())
          : _.currentSlide - _.getSlideCount();
        _.currentDirection = 1;
        break;

      default:
        slideCount = _.currentSlide;
    }

    if (direction !== 'vertical') {
      _.slideHandler(slideCount);
      _.touchObject = {};
      EventManager.trigger(_.$slider, 'swipe', [_, direction]);
    } else {
      _.touchObject = {};
    }
  } else {
    const moved =
      (_.touchObject.startX || 0) !== (_.touchObject.curX || 0) ||
      (_.touchObject.startY || 0) !== (_.touchObject.curY || 0);

    if (moved) {
      _.slideHandler(_.currentSlide);
    }
    _.touchObject = {};
  }
}

/**
 * Swipe direction
 */
export function swipeDirection(this: Slick): string {
  const _ = this;

  const xDist = (_.touchObject.startX || 0) - (_.touchObject.curX || 0);
  const yDist = (_.touchObject.startY || 0) - (_.touchObject.curY || 0);
  const r = Math.atan2(yDist, xDist);

  let swipeAngle = Math.round((r * 180) / Math.PI);
  if (swipeAngle < 0) {
    swipeAngle = 360 - Math.abs(swipeAngle);
  }

  if (_.options.verticalSwiping === true) {
    if (swipeAngle >= 45 && swipeAngle <= 135) {
      return 'down';
    }
    if (swipeAngle >= 225 && swipeAngle <= 315) {
      return 'up';
    }
  }

  if (swipeAngle <= 45 && swipeAngle >= 0) {
    return _.options.rtl === false ? 'left' : 'right';
  }
  if (swipeAngle <= 360 && swipeAngle >= 315) {
    return _.options.rtl === false ? 'left' : 'right';
  }
  if (swipeAngle >= 135 && swipeAngle <= 225) {
    return _.options.rtl === false ? 'right' : 'left';
  }
  if (_.options.verticalSwiping === true) {
    if (swipeAngle >= 35 && swipeAngle <= 135) {
      return 'down';
    } else {
      return 'up';
    }
  }

  return 'vertical';
}

/**
 * Get slide count for swipe
 */
export function getSlideCount(this: Slick): number {
  const _ = this;

  const listSize = _.options.vertical ? DOM.height(_.$list!) : DOM.width(_.$list!);
  const centerOffset = _.options.centerMode === true ? Math.floor(listSize / 2) : 0;
  const swipeTarget = (_.swipeLeft || 0) * -1 + centerOffset;

  if (_.options.swipeToSlide === true && _.$slideTrack) {
    const slides = DOM.children(_.$slideTrack, '.slick-slide');
    let swipedSlide: HTMLElement | null = null;

    for (const slide of slides) {
      const slideOuterSize = _.options.vertical
        ? DOM.outerHeight(slide)
        : DOM.outerWidth(slide);
      const slideOffset = _.options.vertical ? slide.offsetTop : slide.offsetLeft;
      const adjustedOffset = _.options.centerMode !== true
        ? slideOffset + slideOuterSize / 2
        : slideOffset;
      const slideEndBoundary = adjustedOffset + slideOuterSize;

      if (swipeTarget < slideEndBoundary) {
        swipedSlide = slide;
        break;
      }
    }

    if (swipedSlide) {
      const slickIndex = parseInt(swipedSlide.getAttribute('data-slick-index') || '0', 10);
      return Math.abs(slickIndex - _.currentSlide) || 1;
    }

    return _.options.slidesToScroll;
  }

  return _.options.slidesToScroll;
}

/**
 * Check navigable index
 */
export function checkNavigable(this: Slick, index: number): number {
  const _ = this;

  const navigables = _.getNavigableIndexes();
  if (navigables.length === 0) return 0;

  let prevNavigable = 0;

  if (index > navigables[navigables.length - 1]) {
    index = navigables[navigables.length - 1];
  } else {
    for (const n of navigables) {
      if (index < n) {
        index = prevNavigable;
        break;
      }
      prevNavigable = n;
    }
  }

  return index;
}

/**
 * Get navigable indexes
 */
export function getNavigableIndexes(this: Slick): number[] {
  const _ = this;

  const slidesToScroll = Math.max(1, _.options.slidesToScroll);
  const slidesToShow = Math.max(1, _.options.slidesToShow);
  const slideCount = _.slideCount || 0;

  if (slideCount === 0) return [];

  let breakPoint = 0;
  let counter = 0;
  const indexes: number[] = [];
  let max: number;

  if (_.options.infinite === false) {
    max = slideCount;
  } else {
    breakPoint = slidesToScroll * -1;
    counter = slidesToScroll * -1;
    max = slideCount * 2;
  }

  while (breakPoint < max) {
    indexes.push(breakPoint);
    breakPoint = counter + slidesToScroll;
    counter += slidesToScroll <= slidesToShow ? slidesToScroll : slidesToShow;
  }

  return indexes;
}
