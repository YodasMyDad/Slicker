/**
 * Animation Module
 * Handles slide animations, fades, and transitions
 */

import type { Slick } from '../core/SlickComplete';
import * as DOM from '../utils/dom';
import {
  animateCSS,
  animateRAF,
  applyEasingCurve,
  fade,
  setTransform,
  setTransition,
  removeTransition
} from '../utils/css';

/**
 * Animate slide to target position
 */
export function animateSlide(this: Slick, targetLeft: number, callback?: () => void): void {
  const _ = this;

  // Cancel any overlapping in-flight animation cleanly
  if (_.animationTimer !== null) {
    clearTimeout(_.animationTimer);
    _.animationTimer = null;
  }
  if (_.animationCancel) {
    _.animationCancel();
    _.animationCancel = null;
  }

  _.animateHeight();

  if (_.options.rtl === true && _.options.vertical === false) {
    targetLeft = -targetLeft;
  }

  if (_.transformsEnabled === false) {
    if (!_.$slideTrack) {
      callback?.();
      return;
    }

    const prop = _.options.vertical === false ? 'left' : 'top';
    _.animationCancel = animateRAF(
      _.$slideTrack,
      { [prop]: targetLeft },
      {
        duration: _.options.speed,
        easing: _.options.easing,
        complete: () => {
          _.animationCancel = null;
          if (!_.unslicked) callback?.();
        }
      }
    );
    return;
  }

  if (_.cssTransitions === false) {
    const startLeft =
      _.options.rtl === true && _.options.vertical === false
        ? -(_.currentLeft || 0)
        : _.currentLeft || 0;

    if (_.options.speed <= 0) {
      if (_.$slideTrack) {
        const now = Math.ceil(targetLeft);
        const transform = _.options.vertical === false
          ? `translate(${now}px, 0px)`
          : `translate(0px, ${now}px)`;
        setTransform(_.$slideTrack, transform, _.animType || 'transform');
      }
      if (!_.unslicked) callback?.();
      return;
    }

    const startTime = performance.now();
    let rafId = 0;
    let cancelled = false;

    const animate = (currentTime: number) => {
      if (cancelled || _.unslicked) return;
      const elapsed = Math.max(0, currentTime - startTime);
      const progress = Math.min(elapsed / _.options.speed, 1);
      const easedProgress = applyEasingCurve(progress, _.options.easing);
      const now = Math.ceil(startLeft + (targetLeft - startLeft) * easedProgress);

      if (_.$slideTrack) {
        const transform = _.options.vertical === false
          ? `translate(${now}px, 0px)`
          : `translate(0px, ${now}px)`;
        setTransform(_.$slideTrack, transform, _.animType || 'transform');
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        _.animationCancel = null;
        if (!_.unslicked) callback?.();
      }
    };

    _.animationCancel = () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
    rafId = requestAnimationFrame(animate);
  } else {
    // Use CSS transitions
    _.applyTransition();
    targetLeft = Math.ceil(targetLeft);

    if (_.$slideTrack) {
      const transform = _.options.vertical === false
        ? `translate3d(${targetLeft}px, 0px, 0px)`
        : `translate3d(0px, ${targetLeft}px, 0px)`;

      setTransform(_.$slideTrack, transform, _.animType || 'transform');
    }

    if (callback) {
      _.animationTimer = window.setTimeout(() => {
        _.animationTimer = null;
        if (_.unslicked) return;
        _.disableTransition();
        callback();
      }, _.options.speed);
    }
  }
}

/**
 * Animate height for adaptive height
 */
export function animateHeight(this: Slick): void {
  const _ = this;

  if (
    _.options.slidesToShow === 1 &&
    _.options.adaptiveHeight === true &&
    _.options.vertical === false &&
    _.$slides[_.currentSlide] &&
    _.$list
  ) {
    const targetHeight = DOM.outerHeight(_.$slides[_.currentSlide], true);

    if (_.heightAnimationCancel) {
      _.heightAnimationCancel();
      _.heightAnimationCancel = null;
    }

    if (_.cssTransitions) {
      _.heightAnimationCancel = animateCSS(
        _.$list,
        { height: `${targetHeight}px` },
        {
          duration: _.options.speed,
          easing: _.options.cssEase,
          complete: () => {
            _.heightAnimationCancel = null;
          }
        },
        _.transitionType || 'transition'
      );
    } else {
      _.heightAnimationCancel = animateRAF(
        _.$list,
        { height: targetHeight },
        {
          duration: _.options.speed,
          easing: _.options.easing,
          complete: () => {
            _.heightAnimationCancel = null;
          }
        }
      );
    }
  }
}

/**
 * Apply CSS transition
 */
export function applyTransition(this: Slick, slide?: number): void {
  const _ = this;

  if (!_.transitionType) return;

  const transitionValue = _.options.fade === false
    ? `${_.transformType} ${_.options.speed}ms ${_.options.cssEase}`
    : `opacity ${_.options.speed}ms ${_.options.cssEase}`;

  if (_.options.fade === false) {
    if (_.$slideTrack) {
      setTransition(_.$slideTrack, transitionValue, _.transitionType);
    }
  } else if (slide !== undefined && _.$slides[slide]) {
    setTransition(_.$slides[slide], transitionValue, _.transitionType);
  }
}

/**
 * Disable CSS transition
 */
export function disableTransition(this: Slick, slide?: number): void {
  const _ = this;

  if (!_.transitionType) return;

  if (_.options.fade === false) {
    if (_.$slideTrack) {
      removeTransition(_.$slideTrack, _.transitionType);
    }
  } else if (slide !== undefined && _.$slides[slide]) {
    removeTransition(_.$slides[slide], _.transitionType);
  }
}

/**
 * Fade in a slide
 */
export function fadeSlide(this: Slick, slideIndex: number, callback?: () => void): void {
  const _ = this;
  const slide = _.$slides[slideIndex];

  if (!slide) {
    callback?.();
    return;
  }

  if (_.animationTimer !== null) {
    clearTimeout(_.animationTimer);
    _.animationTimer = null;
  }
  if (_.animationCancel) {
    _.animationCancel();
    _.animationCancel = null;
  }

  if (_.cssTransitions === false) {
    DOM.setCSS(slide, {
      zIndex: String(_.options.zIndex)
    });

    _.animationCancel = fade(slide, 1, _.options.speed, () => {
      _.animationCancel = null;
      if (!_.unslicked) callback?.();
    });
  } else {
    _.applyTransition(slideIndex);

    DOM.setCSS(slide, {
      opacity: '1',
      zIndex: String(_.options.zIndex)
    });

    if (callback) {
      _.animationTimer = window.setTimeout(() => {
        _.animationTimer = null;
        if (_.unslicked) return;
        _.disableTransition(slideIndex);
        callback();
      }, _.options.speed);
    }
  }
}

/**
 * Fade out a slide
 */
export function fadeSlideOut(this: Slick, slideIndex: number): void {
  const _ = this;
  const slide = _.$slides[slideIndex];
  if (!slide) return;

  if (_.fadeOutTimer !== null) {
    clearTimeout(_.fadeOutTimer);
    _.fadeOutTimer = null;
  }

  if (_.cssTransitions === false) {
    fade(slide, 0, _.options.speed, () => {
      if (_.unslicked) return;
      DOM.setCSS(slide, {
        zIndex: String(_.options.zIndex - 2)
      });
    });
  } else {
    _.applyTransition(slideIndex);

    DOM.setCSS(slide, {
      opacity: '0',
      zIndex: String(_.options.zIndex - 2)
    });

    _.fadeOutTimer = window.setTimeout(() => {
      _.fadeOutTimer = null;
      if (_.unslicked) return;
      _.disableTransition(slideIndex);
    }, _.options.speed);
  }
}

/**
 * Set CSS transform position
 */
export function setCSS(this: Slick, position: number): void {
  const _ = this;

  if (_.options.rtl === true && _.options.vertical === false) {
    position = -position;
  }

  const x = _.positionProp === 'left' ? `${Math.ceil(position)}px` : '0px';
  const y = _.positionProp === 'top' ? `${Math.ceil(position)}px` : '0px';

  if (_.transformsEnabled === false) {
    if (_.$slideTrack && _.positionProp) {
      DOM.setCSS(_.$slideTrack, {
        [_.positionProp]: _.positionProp === 'left' ? x : y
      });
    }
  } else {
    const transform = _.cssTransitions === false
      ? `translate(${x}, ${y})`
      : `translate3d(${x}, ${y}, 0px)`;

    if (_.$slideTrack && _.animType) {
      setTransform(_.$slideTrack, transform, _.animType);
    }
  }
}

/**
 * Set fade styling
 */
export function setFade(this: Slick): void {
  const _ = this;

  if (!_.$slides.length) return;

  _.$slides.forEach((slide, index) => {
    const targetLeft = (_.slideWidth || 0) * index * -1;

    if (_.options.rtl === true) {
      DOM.setCSS(slide, {
        position: 'relative',
        right: `${targetLeft}px`,
        top: '0',
        zIndex: String(_.options.zIndex - 2),
        opacity: '0'
      });
    } else {
      DOM.setCSS(slide, {
        position: 'relative',
        left: `${targetLeft}px`,
        top: '0',
        zIndex: String(_.options.zIndex - 2),
        opacity: '0'
      });
    }
  });

  if (_.$slides[_.currentSlide]) {
    DOM.setCSS(_.$slides[_.currentSlide], {
      zIndex: String(_.options.zIndex - 1),
      opacity: '1'
    });
  }
}
