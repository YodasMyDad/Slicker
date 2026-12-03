/**
 * Core Slick Methods
 * Main functionality methods for the Slick class
 */

import type { Slick } from './SlickComplete';
import * as DOM from '../utils/dom';
import { EventManager } from '../modules/events';

/**
 * Setup infinite scrolling (clone slides)
 */
export function setupInfinite(this: Slick): void {
  const _ = this;

  if (_.options.fade === true) {
    _.options.centerMode = false;
  }

  if (_.options.infinite === true && _.options.fade === false) {
    let slideIndex: number | null = null;

    if (_.slideCount! > _.options.slidesToShow) {
      const infiniteCount = _.options.centerMode === true
        ? _.options.slidesToShow + 1
        : _.options.slidesToShow;

      // Clone slides at the end (prepend)
      for (let i = _.slideCount!; i > _.slideCount! - infiniteCount; i -= 1) {
        slideIndex = i - 1;
        if (!_.$slides[slideIndex]) continue;
        const clonedSlide = DOM.clone(_.$slides[slideIndex], true);
        DOM.removeAttributes(clonedSlide, 'id');
        DOM.setAttributes(clonedSlide, {
          'data-slick-index': String(slideIndex - _.slideCount!)
        });
        DOM.addClass(clonedSlide, 'slick-cloned');
        DOM.prepend(_.$slideTrack!, clonedSlide);
      }

      // Clone slides at the beginning (append)
      for (let i = 0; i < infiniteCount; i += 1) {
        slideIndex = i;
        if (!_.$slides[slideIndex]) continue;
        const clonedSlide = DOM.clone(_.$slides[slideIndex], true);
        DOM.removeAttributes(clonedSlide, 'id');
        DOM.setAttributes(clonedSlide, {
          'data-slick-index': String(slideIndex + _.slideCount!)
        });
        DOM.addClass(clonedSlide, 'slick-cloned');
        DOM.append(_.$slideTrack!, clonedSlide);
      }

      // Remove IDs from cloned elements
      const clonedElements = DOM.find(_.$slideTrack!, '.slick-cloned [id]');
      clonedElements.forEach(el => DOM.removeAttributes(el, 'id'));
    }
  }
}

/**
 * Set slide classes (active, center, current)
 */
export function setSlideClasses(this: Slick, index: number): void {
  const _ = this;

  if (!_.$slides.length) {
    return;
  }

  const safeIndex = Math.max(0, Math.min(index, _.$slides.length - 1));
  const allSlides = DOM.find(_.$slider, '.slick-slide');

  allSlides.forEach(slide => {
    DOM.removeClass(slide, 'slick-active', 'slick-center', 'slick-current');
    DOM.setAttributes(slide, { 'aria-hidden': 'true', 'tabindex': '-1' });
  });

  if (_.$slides[safeIndex]) {
    DOM.addClass(_.$slides[safeIndex], 'slick-current');
    DOM.setAttributes(_.$slides[safeIndex], { 'tabindex': '0' });
  }

  if (_.options.centerMode === true) {
    let evenCoef: number;
    let centerOffset: number;
    const effectiveSlidesToShow = Math.min(_.options.slidesToShow, _.$slides.length);

    if (_.options.slidesToShow >= _.$slides.length) {
      evenCoef = -1;
      centerOffset = effectiveSlidesToShow;
    } else {
      evenCoef = effectiveSlidesToShow % 2 === 0 ? 1 : 0;
      centerOffset = Math.floor(effectiveSlidesToShow / 2);
    }

    if (_.options.infinite === true && _.slideCount! > _.options.slidesToShow) {
      if (safeIndex >= centerOffset && safeIndex <= _.slideCount! - 1 - centerOffset) {
        const startIndex = Math.max(0, safeIndex - centerOffset + evenCoef);
        const endIndex = Math.min(_.$slides.length, safeIndex + centerOffset + 1);

        for (let i = startIndex; i < endIndex; i++) {
          DOM.addClass(_.$slides[i], 'slick-active');
          DOM.setAttributes(_.$slides[i], { 'aria-hidden': 'false', 'tabindex': '0' });
        }
      } else {
        const indexOffset = _.options.slidesToShow + safeIndex;
        const start = Math.max(0, indexOffset - centerOffset + 1 + evenCoef);
        const end = Math.min(allSlides.length, indexOffset + centerOffset + 2);

        for (let i = start; i < end; i++) {
          DOM.addClass(allSlides[i], 'slick-active');
          DOM.setAttributes(allSlides[i], { 'aria-hidden': 'false', 'tabindex': '0' });
        }
      }

      if (safeIndex === 0) {
        const targetSlide = allSlides[_.options.slidesToShow + _.slideCount! + 1];
        if (targetSlide) {
          DOM.addClass(targetSlide, 'slick-center');
        }
      } else if (safeIndex === _.slideCount! - 1) {
        const targetSlide = allSlides[_.options.slidesToShow];
        if (targetSlide) {
          DOM.addClass(targetSlide, 'slick-center');
        }
      }
    } else {
      // Non-infinite centerMode or slideCount <= slidesToShow: mark visible centered slides active
      const startIndex = Math.max(0, safeIndex - centerOffset + evenCoef);
      const endIndex = Math.min(_.$slides.length, safeIndex + centerOffset + 1);

      for (let i = startIndex; i < endIndex; i++) {
        DOM.addClass(_.$slides[i], 'slick-active');
        DOM.setAttributes(_.$slides[i], { 'aria-hidden': 'false', 'tabindex': '0' });
      }
    }

    if (_.$slides[safeIndex]) {
      DOM.addClass(_.$slides[safeIndex], 'slick-center');
    }
  } else {
    if (safeIndex >= 0 && safeIndex <= _.slideCount! - _.options.slidesToShow) {
      for (let i = safeIndex; i < safeIndex + _.options.slidesToShow && i < _.$slides.length; i++) {
        DOM.addClass(_.$slides[i], 'slick-active');
        DOM.setAttributes(_.$slides[i], { 'aria-hidden': 'false', 'tabindex': '0' });
      }
    } else if (allSlides.length <= _.options.slidesToShow) {
      allSlides.forEach(slide => {
        DOM.addClass(slide, 'slick-active');
        DOM.setAttributes(slide, { 'aria-hidden': 'false', 'tabindex': '0' });
      });
    } else {
      const remainder = _.slideCount! % _.options.slidesToShow;
      const indexOffset = _.options.infinite === true ? _.options.slidesToShow + safeIndex : safeIndex;

      if (
        _.options.slidesToShow === _.options.slidesToScroll &&
        _.slideCount! - safeIndex < _.options.slidesToShow
      ) {
        const start = Math.max(0, indexOffset - (_.options.slidesToShow - remainder));
        const end = Math.min(allSlides.length, indexOffset + remainder);

        for (let i = start; i < end; i++) {
          DOM.addClass(allSlides[i], 'slick-active');
          DOM.setAttributes(allSlides[i], { 'aria-hidden': 'false', 'tabindex': '0' });
        }
      } else {
        const start = Math.max(0, indexOffset);
        const end = Math.min(allSlides.length, indexOffset + _.options.slidesToShow);
        for (let i = start; i < end; i++) {
          DOM.addClass(allSlides[i], 'slick-active');
          DOM.setAttributes(allSlides[i], { 'aria-hidden': 'false', 'tabindex': '0' });
        }
      }
    }
  }

  // Blur focused element only if it now sits inside a hidden slide (avoids aria-hidden focus warning
  // without stripping focus from slides that remained visible)
  const activeElement = document.activeElement as HTMLElement | null;
  if (activeElement && _.$slider.contains(activeElement)) {
    const focusedSlide = DOM.closest(activeElement, '.slick-slide');
    if (focusedSlide && focusedSlide.getAttribute('aria-hidden') === 'true') {
      activeElement.blur();
    }
  }

  if (_.options.lazyLoad === 'ondemand' || _.options.lazyLoad === 'anticipated') {
    _.lazyLoad();
  }
}

/**
 * Start load (hide arrows and dots initially)
 */
export function startLoad(this: Slick): void {
  const _ = this;

  if (_.options.arrows === true && _.slideCount! > _.options.slidesToShow) {
    if (_.$prevArrow) DOM.setCSS(_.$prevArrow, { display: 'none' });
    if (_.$nextArrow) DOM.setCSS(_.$nextArrow, { display: 'none' });
  }

  if (_.options.dots === true && _.slideCount! > _.options.slidesToShow) {
    if (_.$dots) DOM.setCSS(_.$dots, { display: 'none' });
  }

  DOM.addClass(_.$slider, 'slick-loading');
}

/**
 * Load slider (show it)
 */
export function loadSlider(this: Slick): void {
  const _ = this;

  _.setPosition();

  if (_.$slideTrack) {
    DOM.setCSS(_.$slideTrack, { opacity: '1' });
  }

  DOM.removeClass(_.$slider, 'slick-loading');

  _.initUI();

  if (_.options.lazyLoad === 'progressive') {
    _.progressiveLazyLoad();
  }
}

/**
 * Initialize UI (show arrows and dots)
 */
export function initUI(this: Slick): void {
  const _ = this;

  if (_.options.arrows === true && _.slideCount! > _.options.slidesToShow) {
    if (_.$prevArrow) DOM.setCSS(_.$prevArrow, { display: '' });
    if (_.$nextArrow) DOM.setCSS(_.$nextArrow, { display: '' });
  }

  if (_.options.dots === true && _.slideCount! > _.options.slidesToShow) {
    if (_.$dots) DOM.setCSS(_.$dots, { display: '' });
  }
}

/**
 * Set dimensions
 */
export function setDimensions(this: Slick): void {
  const _ = this;

  if (!_.$list || !_.$slideTrack) {
    return;
  }

  if (_.options.vertical === false) {
    if (!_.options.adaptiveHeight) {
      DOM.setCSS(_.$list, { height: '' });
    }
    if (_.options.centerMode === true) {
      DOM.setCSS(_.$list, {
        padding: `0px ${_.options.centerPadding}`
      });
    } else {
      DOM.setCSS(_.$list, { padding: '' });
    }
  } else {
    const firstSlideHeight = _.$slides[0] ? DOM.outerHeight(_.$slides[0], true) : 0;
    DOM.setCSS(_.$list, {
      height: `${firstSlideHeight * _.options.slidesToShow}px`
    });

    if (_.options.centerMode === true) {
      DOM.setCSS(_.$list, {
        padding: `${_.options.centerPadding} 0px`
      });
    } else {
      DOM.setCSS(_.$list, { padding: '' });
    }
  }

  // Match jQuery's .width()/.height() behavior (content box, exclude padding/border)
  _.listWidth = Math.ceil(DOM.width(_.$list));
  _.listHeight = Math.ceil(DOM.height(_.$list));

  if (!_.$slides.length) {
    _.slideWidth = Math.ceil(_.listWidth / _.options.slidesToShow);
    DOM.setCSS(_.$slideTrack, { width: '0px' });
    return;
  }

  if (_.options.vertical === false && _.options.variableWidth === false) {
    _.slideWidth = Math.ceil(_.listWidth / _.options.slidesToShow);
    const trackWidth = _.slideWidth * DOM.children(_.$slideTrack, '.slick-slide').length;
    DOM.setCSS(_.$slideTrack, { width: `${Math.ceil(trackWidth)}px`, height: '' });
  } else if (_.options.variableWidth === true) {
    DOM.setCSS(_.$slideTrack, { width: `${5000 * _.slideCount!}px`, height: '' });
  } else {
    _.slideWidth = Math.ceil(_.listWidth);
    const firstSlideHeight = DOM.outerHeight(_.$slides[0], true);
    const trackHeight = firstSlideHeight * DOM.children(_.$slideTrack, '.slick-slide').length;
    DOM.setCSS(_.$slideTrack, { height: `${Math.ceil(trackHeight)}px`, width: '' });
  }

  const firstSlide = _.$slides[0];
  const firstSlideStyle = window.getComputedStyle(firstSlide);
  const offset = firstSlideStyle.boxSizing === 'border-box'
    ? DOM.outerWidth(firstSlide, true) - firstSlide.offsetWidth
    : DOM.outerWidth(firstSlide, true) - DOM.width(firstSlide);

  if (_.options.variableWidth === false) {
    const slideChildren = DOM.children(_.$slideTrack, '.slick-slide');
    const targetWidth = Math.max(0, (_.slideWidth || 0) - offset);
    slideChildren.forEach(slide => {
      DOM.setCSS(slide, { width: `${targetWidth}px` });
    });
  }
}

/**
 * Set height (for adaptive height)
 */
export function setHeight(this: Slick): void {
  const _ = this;

  if (
    _.options.slidesToShow === 1 &&
    _.options.adaptiveHeight === true &&
    _.options.vertical === false &&
    _.$slides[_.currentSlide] &&
    _.$list
  ) {
    const targetHeight = DOM.outerHeight(_.$slides[_.currentSlide], true);
    DOM.setCSS(_.$list, { height: `${targetHeight}px` });
  }
}

/**
 * Set position
 */
export function setPosition(this: Slick): void {
  const _ = this;

  if (_.unslicked) {
    return;
  }

  _.setDimensions();
  _.setHeight();

  if (_.options.fade === false) {
    _.setCSS(_.getLeft(_.currentSlide));
  } else {
    _.setFade();
  }

  EventManager.trigger(_.$slider, 'setPosition', [_]);
}

/**
 * Resize handler
 */
export function resize(this: Slick): void {
  const _ = this;

  const currentWindowWidth = window.innerWidth || document.documentElement.clientWidth || 0;
  if (currentWindowWidth !== _.windowWidth) {
    if (_.windowTimer !== null) {
      clearTimeout(_.windowTimer);
    }

    _.windowTimer = window.setTimeout(() => {
      _.windowTimer = null;
      if (_.unslicked) return;
      _.windowWidth = window.innerWidth || document.documentElement.clientWidth || 0;
      _.checkResponsive();
      if (!_.unslicked) {
        _.setPosition();
      }
    }, 50);
  }
}

/**
 * Autoplay
 */
export function autoPlay(this: Slick): void {
  const _ = this;

  _.autoPlayClear();

  if (
    !_.unslicked &&
    _.options.autoplay &&
    !_.paused &&
    _.slideCount! > _.options.slidesToShow
  ) {
    _.autoPlayTimer = window.setInterval(_.boundAutoPlayIterator, _.options.autoplaySpeed);
  }
}

/**
 * Autoplay iterator
 */
export function autoPlayIterator(this: Slick): void {
  const _ = this;

  if (_.unslicked || !_.slideCount) {
    _.autoPlayClear();
    return;
  }

  let slideTo = _.currentSlide + _.options.slidesToScroll;

  if (!_.paused && !_.interrupted && !_.focussed) {
    if (_.options.infinite === false) {
      const maxSlide = _.options.centerMode
        ? _.slideCount - 1
        : Math.max(0, _.slideCount - _.options.slidesToShow);

      if (_.direction === 1) {
        if (_.currentSlide >= maxSlide) {
          _.direction = 0;
          slideTo = Math.max(0, _.currentSlide - _.options.slidesToScroll);
        } else {
          slideTo = Math.min(maxSlide, _.currentSlide + _.options.slidesToScroll);
          if (slideTo >= maxSlide) {
            _.direction = 0;
          }
        }
      } else {
        slideTo = Math.max(0, _.currentSlide - _.options.slidesToScroll);
        if (slideTo <= 0) {
          _.direction = 1;
        }
      }
    }

    _.slideHandler(slideTo);
  }
}
