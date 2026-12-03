/**
 * Public API Methods
 * All public-facing methods for the Slick carousel
 */

import type { Slick } from './SlickComplete';
import type { SlickOptions } from '../types';
import { createInitialState, sanitizeOptions } from './defaults';
import * as DOM from '../utils/dom';
import { EventManager } from '../modules/events';

/**
 * Add slide
 */
export function slickAdd(
  this: Slick,
  markup: string | HTMLElement,
  index?: number | boolean,
  addBefore?: boolean
): void {
  const _ = this;

  if (_.unslicked || !_.$slideTrack) return;

  if (typeof index === 'boolean') {
    addBefore = index;
    index = undefined;
  } else if (
    typeof index === 'number' &&
    (index < 0 || (index >= _.slideCount! && !(index === 0 && _.slideCount === 0)))
  ) {
    return;
  }

  _.unload();

  let newSlide: HTMLElement;
  if (typeof markup === 'string') {
    newSlide = DOM.createElementFromHTML(markup);
  } else {
    newSlide = markup;
  }

  if (!newSlide) {
    _.reinit();
    return;
  }

  DOM.setData(newSlide, 'originalStyling', newSlide.getAttribute('style') || '');

  if (typeof index === 'number') {
    if (index === 0 && _.$slides.length === 0) {
      DOM.append(_.$slideTrack, newSlide);
    } else if (addBefore) {
      DOM.insertBefore(newSlide, _.$slides[index]);
    } else {
      DOM.insertAfter(newSlide, _.$slides[index]);
    }
  } else {
    if (addBefore === true) {
      DOM.prepend(_.$slideTrack, newSlide);
    } else {
      DOM.append(_.$slideTrack, newSlide);
    }
  }

  _.$slides = DOM.children(_.$slideTrack, _.options.slide || undefined);

  // Detach and reappend to reset order
  _.$slides.forEach(slide => DOM.detach(slide));
  _.$slides.forEach(slide => DOM.append(_.$slideTrack!, slide));

  // Reset data attributes
  _.$slides.forEach((slide, idx) => {
    DOM.setAttributes(slide, { 'data-slick-index': String(idx) });
  });

  if (_.isFiltered && _.$slidesCache) {
    _.$slidesCache = [..._.$slidesCache, newSlide];
  } else {
    _.$slidesCache = _.$slides;
  }

  _.reinit();
}

/**
 * Remove slide
 */
export function slickRemove(
  this: Slick,
  index?: number | boolean,
  removeBefore?: boolean,
  removeAll?: boolean
): boolean | void {
  const _ = this;

  if (_.unslicked || !_.$slideTrack) return false;

  if (typeof index === 'boolean') {
    removeBefore = index;
    index = removeBefore === true ? 0 : _.slideCount! - 1;
  } else if (index === undefined) {
    index = removeBefore === true ? 0 : _.slideCount! - 1;
  } else {
    index = removeBefore === true ? --index : index;
  }

  if (_.slideCount! < 1 || index < 0 || index > _.slideCount! - 1) {
    return false;
  }

  _.unload();

  if (removeAll === true) {
    _.$slides.forEach(slide => DOM.remove(slide));
    if (_.isFiltered) {
      _.$slidesCache = [];
    }
  } else {
    const slides = DOM.children(_.$slideTrack, _.options.slide || undefined);
    const removed = slides[index];
    if (removed) {
      DOM.remove(removed);
      if (_.isFiltered && _.$slidesCache) {
        _.$slidesCache = _.$slidesCache.filter(s => s !== removed);
      }
    }
  }

  _.$slides = DOM.children(_.$slideTrack, _.options.slide || undefined);

  _.$slides.forEach(slide => DOM.detach(slide));
  _.$slides.forEach(slide => DOM.append(_.$slideTrack!, slide));

  _.$slides.forEach((slide, idx) => {
    DOM.setAttributes(slide, { 'data-slick-index': String(idx) });
  });

  if (!_.isFiltered) {
    _.$slidesCache = _.$slides;
  }

  _.reinit();
}

/**
 * Filter slides
 */
export function slickFilter(
  this: Slick,
  filter: string | ((index: number, element: HTMLElement) => boolean)
): void {
  const _ = this;

  if (_.unslicked || !_.$slideTrack || filter == null) {
    return;
  }

  // Only capture the full unfiltered slide list on first filter so consecutive filters don't lose slides
  if (!_.isFiltered) {
    _.$slidesCache = [..._.$slides];
    _.isFiltered = true;
  }

  _.unload();

  const slides = DOM.children(_.$slideTrack, _.options.slide || undefined);
  slides.forEach(slide => DOM.detach(slide));

  const sourceSlides = _.$slidesCache || [];
  let filteredSlides: HTMLElement[];
  if (typeof filter === 'string') {
    filteredSlides = sourceSlides.filter(slide => slide.matches(filter));
  } else {
    filteredSlides = sourceSlides.filter((slide, index) => filter(index, slide));
  }

  filteredSlides.forEach((slide, idx) => {
    DOM.setAttributes(slide, { 'data-slick-index': String(idx) });
    DOM.append(_.$slideTrack!, slide);
  });

  _.currentSlide = 0;
  _.reinit();
}

/**
 * Unfilter slides
 */
export function slickUnfilter(this: Slick): void {
  const _ = this;

  if (_.unslicked || !_.$slideTrack) return;

  if (_.$slidesCache !== null) {
    _.unload();

    const slides = DOM.children(_.$slideTrack, _.options.slide || undefined);
    slides.forEach(slide => DOM.detach(slide));

    _.$slidesCache.forEach((slide, idx) => {
      DOM.setAttributes(slide, { 'data-slick-index': String(idx) });
      DOM.append(_.$slideTrack!, slide);
    });

    _.isFiltered = false;
    _.$slidesCache = null;
    _.reinit();
  }
}

/**
 * Set option
 * Supports:
 *  - slickSetOption('speed', 300, true)
 *  - slickSetOption('responsive', [...], true)
 *  - slickSetOption({ dots: false, arrows: true }, true)
 */
export function slickSetOption(
  this: Slick,
  option: string | Partial<SlickOptions>,
  value?: any,
  refresh = false
): void {
  const _ = this;

  let type: 'single' | 'multiple' | 'responsive' | null = null;

  if (typeof option === 'object' && option !== null) {
    type = 'multiple';
    refresh = Boolean(value);
  } else if (typeof option === 'string') {
    if (option === 'responsive' && Array.isArray(value)) {
      type = 'responsive';
    } else if (value !== undefined) {
      type = 'single';
    }
  }

  const prevRows = _.options.rows;
  const prevSlidesPerRow = _.options.slidesPerRow;

  if (type === 'single') {
    (_.options as any)[option as string] = value;
    (_.originalSettings as any)[option as string] = value;
  } else if (type === 'multiple') {
    Object.entries(option as Partial<SlickOptions>).forEach(([opt, val]) => {
      (_.options as any)[opt] = val;
      (_.originalSettings as any)[opt] = val;
    });
  } else if (type === 'responsive') {
    for (const item of value) {
      if (!Array.isArray(_.options.responsive)) {
        _.options.responsive = [item];
      } else {
        let l = _.options.responsive.length - 1;

        // Remove duplicates
        while (l >= 0) {
          if (_.options.responsive[l].breakpoint === item.breakpoint) {
            _.options.responsive.splice(l, 1);
          }
          l--;
        }

        _.options.responsive.push(item);
      }
    }
    _.originalSettings.responsive = _.options.responsive ? [..._.options.responsive] : null;
  }

  sanitizeOptions(_.options);
  sanitizeOptions(_.originalSettings);

  if (refresh && !_.unslicked) {
    if (_.options.rows !== prevRows || _.options.slidesPerRow !== prevSlidesPerRow) {
      _.refresh();
    } else {
      _.unload();
      _.reinit();
    }
  }
}

/**
 * Unload slider (prepares for reinit without detaching $list / $slideTrack)
 */
export function unload(this: Slick): void {
  const _ = this;

  _.clearAnimations();
  _.autoPlayClear();
  _.animating = false;

  const clonedSlides = DOM.find(_.$slider, '.slick-cloned');
  clonedSlides.forEach(slide => DOM.remove(slide));

  if (_.$dots) {
    EventManager.off(_.$dots, 'click.slick keydown.slick mouseenter.slick mouseleave.slick');
    DOM.find(_.$dots, 'li').forEach(li => {
      EventManager.off(li, 'mouseenter.slick mouseleave.slick');
    });
    DOM.remove(_.$dots);
    _.$dots = null;
  }
  DOM.removeClass(_.$slider, 'slick-dotted');

  if (_.$prevArrow) {
    EventManager.off(_.$prevArrow, 'click.slick keydown.slick');
    if (
      DOM.getData(_.$prevArrow, 'slickCreatedArrow') === true ||
      (typeof _.options.prevArrow === 'string' && DOM.isHTML(_.options.prevArrow))
    ) {
      DOM.remove(_.$prevArrow);
      _.$prevArrow = null;
    }
  }

  if (_.$nextArrow) {
    EventManager.off(_.$nextArrow, 'click.slick keydown.slick');
    if (
      DOM.getData(_.$nextArrow, 'slickCreatedArrow') === true ||
      (typeof _.options.nextArrow === 'string' && DOM.isHTML(_.options.nextArrow))
    ) {
      DOM.remove(_.$nextArrow);
      _.$nextArrow = null;
    }
  }

  if (_.$slideTrack) {
    EventManager.off(_.$slideTrack, 'click.slick');
    DOM.setCSS(_.$slideTrack, {
      transform: '',
      left: '',
      top: '',
      width: '',
      height: '',
      transition: ''
    });
  }

  if (_.$list) {
    DOM.setCSS(_.$list, {
      padding: '',
      height: '',
      transition: ''
    });
  }

  _.$slides.forEach(slide => {
    DOM.removeClass(slide, 'slick-slide', 'slick-active', 'slick-center', 'slick-visible', 'slick-current');
    DOM.setAttributes(slide, { 'aria-hidden': 'true' });

    const originalStyling = DOM.getData(slide, 'originalStyling');
    if (originalStyling) {
      slide.setAttribute('style', originalStyling);
    } else {
      slide.removeAttribute('style');
    }
  });
}

/**
 * Destroy slider
 */
export function destroy(this: Slick, refresh?: boolean): void {
  const _ = this;

  if (_.unslicked) {
    return;
  }

  _.clearAnimations();
  _.autoPlayClear();

  if (_.windowTimer !== null) {
    clearTimeout(_.windowTimer);
    _.windowTimer = null;
  }

  _.touchObject = {};
  _.cleanUpEvents();

  const clonedSlides = DOM.find(_.$slider, '.slick-cloned');
  clonedSlides.forEach(slide => DOM.remove(slide));

  if (_.$dots) {
    DOM.remove(_.$dots);
    _.$dots = null;
  }

  if (_.$prevArrow) {
    DOM.removeClass(_.$prevArrow, 'slick-disabled', 'slick-arrow', 'slick-hidden');
    DOM.removeAttributes(_.$prevArrow, 'aria-hidden', 'aria-disabled', 'tabindex');
    DOM.setCSS(_.$prevArrow, { display: '' });

    if (
      DOM.getData(_.$prevArrow, 'slickCreatedArrow') === true ||
      (typeof _.options.prevArrow === 'string' && DOM.isHTML(_.options.prevArrow))
    ) {
      DOM.remove(_.$prevArrow);
    }
    _.$prevArrow = null;
  }

  if (_.$nextArrow) {
    DOM.removeClass(_.$nextArrow, 'slick-disabled', 'slick-arrow', 'slick-hidden');
    DOM.removeAttributes(_.$nextArrow, 'aria-hidden', 'aria-disabled', 'tabindex');
    DOM.setCSS(_.$nextArrow, { display: '' });

    if (
      DOM.getData(_.$nextArrow, 'slickCreatedArrow') === true ||
      (typeof _.options.nextArrow === 'string' && DOM.isHTML(_.options.nextArrow))
    ) {
      DOM.remove(_.$nextArrow);
    }
    _.$nextArrow = null;
  }

  if (_.$slides) {
    const idPrefix = `slick-slide-${_.instanceUid}-`;

    _.$slides.forEach(slide => {
      DOM.removeClass(slide, 'slick-slide', 'slick-active', 'slick-center', 'slick-visible', 'slick-current');
      DOM.removeAttributes(slide, 'aria-hidden', 'data-slick-index', 'tabindex', 'role', 'aria-describedby');

      if (slide.id && slide.id.startsWith(idPrefix)) {
        slide.removeAttribute('id');
      }

      const interactiveElements = DOM.find(slide, 'a, input, button, select');
      interactiveElements.forEach(el => {
        if (el.getAttribute('tabindex') === '-1' || el.getAttribute('tabindex') === '0') {
          el.removeAttribute('tabindex');
        }
      });

      const originalStyling = DOM.getData(slide, 'originalStyling');
      if (originalStyling) {
        slide.setAttribute('style', originalStyling);
      } else {
        slide.removeAttribute('style');
      }
    });

    if (_.$slideTrack) {
      const slides = DOM.children(_.$slideTrack, _.options.slide || undefined);
      slides.forEach(slide => DOM.detach(slide));
      DOM.detach(_.$slideTrack);
      _.$slideTrack = null;
    }

    if (_.$list) {
      DOM.detach(_.$list);
      _.$list = null;
    }

    // Restore original unfiltered slides if filtered, otherwise current slides
    const slidesToRestore = _.isFiltered && _.$slidesCache ? _.$slidesCache : _.$slides;
    slidesToRestore.forEach(slide => DOM.append(_.$slider, slide));
  }

  _.cleanUpRows();

  DOM.removeClass(_.$slider, 'slick-slider', 'slick-initialized', 'slick-dotted', 'slick-vertical', 'slick-loading');
  _.unslicked = true;
  _.isFiltered = false;

  if (!refresh) {
    if ((_.$slider as any).slicker === _) {
      delete (_.$slider as any).slicker;
    }
    if ((_.$slider as any).slick === _) {
      delete (_.$slider as any).slick;
    }
    EventManager.trigger(_.$slider, 'destroy', [_]);
  }
}

/**
 * Clean up rows
 */
export function cleanUpRows(this: Slick): void {
  const _ = this;

  // Only unwrap if multi-row/grid markup was actually built
  if (!_.rowsBuilt) {
    return;
  }

  const originalSlides = DOM.find(_.$slider, ':scope > div > div > *');
  originalSlides.forEach(slide => {
    const originalRowStyling = DOM.getData(slide, 'originalRowStyling');
    if (originalRowStyling) {
      slide.setAttribute('style', originalRowStyling);
    } else {
      slide.removeAttribute('style');
    }
  });

  DOM.empty(_.$slider);
  originalSlides.forEach(slide => DOM.append(_.$slider, slide));
  _.rowsBuilt = false;
}

/**
 * Clean up events
 */
export function cleanUpEvents(this: Slick): void {
  const _ = this;

  if (_.$dots !== null) {
    EventManager.off(_.$dots, 'click.slick mouseenter.slick mouseleave.slick keydown.slick');
    DOM.find(_.$dots, 'li').forEach(li => {
      EventManager.off(li, 'mouseenter.slick mouseleave.slick');
    });
  }

  EventManager.off(_.$slider, 'focusin.slick focusout.slick');

  if (_.$prevArrow) {
    EventManager.off(_.$prevArrow, 'click.slick keydown.slick');
  }

  if (_.$nextArrow) {
    EventManager.off(_.$nextArrow, 'click.slick keydown.slick');
  }

  if (_.$list) {
    EventManager.off(_.$list, 'touchstart.slick mousedown.slick');
    EventManager.off(_.$list, 'touchmove.slick mousemove.slick');
    EventManager.off(_.$list, 'touchend.slick mouseup.slick');
    EventManager.off(_.$list, 'touchcancel.slick mouseleave.slick');
    EventManager.off(_.$list, 'click.slick');
    EventManager.off(_.$list, 'mouseenter.slick');
    EventManager.off(_.$list, 'mouseleave.slick');
    EventManager.off(_.$list, 'keydown.slick');
  }

  if (_.$slideTrack) {
    EventManager.off(_.$slideTrack, 'click.slick');
    const draggableElements = DOM.find(_.$slideTrack, ':not([draggable="true"])');
    draggableElements.forEach(el => {
      el.removeEventListener('dragstart', _.preventDefault);
    });
  }

  EventManager.off(document, `${_.visibilityChange}.slick.slick-${_.instanceUid}`);
  EventManager.off(window, `orientationchange.slick.slick-${_.instanceUid}`);
  EventManager.off(window, `resize.slick.slick-${_.instanceUid}`);
  EventManager.off(window, `load.slick.slick-${_.instanceUid}`);
}

/**
 * Reinitialize slider
 */
export function reinit(this: Slick): void {
  const _ = this;

  if (_.unslicked || !_.$slideTrack) return;

  _.animating = false;
  _.$slides = DOM.children(_.$slideTrack, _.options.slide || undefined);
  _.$slides.forEach((slide, idx) => {
    DOM.addClass(slide, 'slick-slide');
    DOM.setAttributes(slide, { 'data-slick-index': String(idx) });
  });

  _.slideCount = _.$slides.length;

  if (_.slideCount === 0 || _.slideCount <= _.options.slidesToShow) {
    _.currentSlide = 0;
  } else if (_.currentSlide >= _.slideCount) {
    _.currentSlide = Math.max(0, _.currentSlide - _.options.slidesToScroll);
    if (_.currentSlide >= _.slideCount) {
      _.currentSlide = _.slideCount - 1;
    }
  } else if (_.currentSlide < 0) {
    _.currentSlide = 0;
  }

  if (_.options.centerMode === true || _.options.swipeToSlide === true) {
    _.options.slidesToScroll = 1;
  }

  if (_.$list) {
    if (_.options.draggable === true) {
      DOM.addClass(_.$list, 'draggable');
    } else {
      DOM.removeClass(_.$list, 'draggable');
    }
  }

  _.registerBreakpoints();
  _.setProps();
  _.setupInfinite();
  _.buildArrows();
  _.updateArrows();
  _.initArrowEvents();
  _.buildDots();
  _.updateDots();
  _.initDotEvents();
  _.cleanUpSlideEvents();
  _.initSlideEvents();
  _.checkResponsive(false, true);

  if (_.unslicked) return;

  if (_.options.focusOnSelect === true && _.$slideTrack) {
    EventManager.off(_.$slideTrack, 'click.slick');
    EventManager.delegate(_.$slideTrack, 'click.slick', '.slick-slide', (event) => {
      _.boundSelectHandler(event);
    });
  }

  _.setSlideClasses(typeof _.currentSlide === 'number' ? _.currentSlide : 0);
  _.setPosition();
  _.focusHandler();

  if (_.options.accessibility === true) {
    _.initADA();
  }

  _.paused = !_.options.autoplay;
  _.autoPlay();

  EventManager.trigger(_.$slider, 'reInit', [_]);
}

/**
 * Clean up slide events
 */
export function cleanUpSlideEvents(this: Slick): void {
  const _ = this;

  if (_.$list) {
    EventManager.off(_.$list, 'mouseenter.slick');
    EventManager.off(_.$list, 'mouseleave.slick');
  }
}

/**
 * Initialize slide events
 */
export function initSlideEvents(this: Slick): void {
  const _ = this;

  if (_.options.pauseOnHover && _.$list) {
    EventManager.on(_.$list, 'mouseenter.slick', () => {
      _.interrupt(true);
    });

    EventManager.on(_.$list, 'mouseleave.slick', () => {
      _.interrupt(false);
    });
  }
}

/**
 * Refresh slider
 */
export function refresh(this: Slick, initializing?: boolean): void {
  const _ = this;

  const lastVisibleIndex = Math.max(0, _.slideCount! - _.options.slidesToShow);

  // In non-infinite sliders, don't go past the last visible index
  if (!_.options.infinite && _.currentSlide > lastVisibleIndex) {
    _.currentSlide = lastVisibleIndex;
  }

  // If less slides than to show, go to start
  if (_.slideCount! <= _.options.slidesToShow) {
    _.currentSlide = 0;
  }

  const currentSlide = _.currentSlide;
  _.destroy(true);

  Object.assign(_, createInitialState(), { currentSlide });
  _.init();

  if (!initializing && !_.unslicked) {
    (_.changeSlide as any)(
      {
        data: {
          message: 'index',
          index: currentSlide
        }
      },
      true
    );
  }
}

/**
 * Prevent default
 */
export function preventDefault(event: Event): void {
  event.preventDefault();
}
