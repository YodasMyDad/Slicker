/**
 * Lazy Loading Module
 * Handles lazy image loading
 */

import type { Slick } from '../core/SlickComplete';
import * as DOM from '../utils/dom';
import { EventManager } from './events';

/**
 * Lazy load images
 */
export function lazyLoad(this: Slick): void {
  const _ = this;

  if (_.unslicked || !_.slideCount) {
    return;
  }

  let rangeStart: number;
  let rangeEnd: number;

  function loadImages(imagesScope: HTMLElement[]) {
    const seen = new Set<HTMLElement>();

    imagesScope.forEach(scope => {
      if (!scope) return;
      const images = DOM.find(scope, 'img[data-lazy]');

      images.forEach(image => {
        if (seen.has(image) || DOM.getData(image, 'lazyLoading') === true) {
          return;
        }
        seen.add(image);
        DOM.setData(image, 'lazyLoading', true);

        const imageSource = image.getAttribute('data-lazy');
        const imageSrcSet = image.getAttribute('data-srcset');
        const imageSizes = image.getAttribute('data-sizes') || _.$slider.getAttribute('data-sizes');
        const imageToLoad = document.createElement('img');

        imageToLoad.onload = () => {
          DOM.removeData(image, 'lazyLoading');
          if (_.unslicked) return;

          if (imageSrcSet) {
            image.setAttribute('srcset', imageSrcSet);
            if (imageSizes) {
              image.setAttribute('sizes', imageSizes);
            }
          }

          if (imageSource) {
            image.setAttribute('src', imageSource);
          }

          DOM.removeAttributes(image, 'data-lazy', 'data-srcset', 'data-sizes');
          DOM.removeClass(image, 'slick-loading');
          DOM.setCSS(image, { opacity: '1' });

          if (_.options.adaptiveHeight === true) {
            _.setPosition();
          }

          EventManager.trigger(_.$slider, 'lazyLoaded', [_, image, imageSource]);
        };

        imageToLoad.onerror = () => {
          DOM.removeData(image, 'lazyLoading');
          if (_.unslicked) return;

          DOM.removeAttributes(image, 'data-lazy');
          DOM.removeClass(image, 'slick-loading');
          DOM.addClass(image, 'slick-lazyload-error');

          EventManager.trigger(_.$slider, 'lazyLoadError', [_, image, imageSource]);
        };

        if (imageSrcSet) {
          imageToLoad.srcset = imageSrcSet;
          if (imageSizes) {
            imageToLoad.sizes = imageSizes;
          }
        }
        if (imageSource) {
          imageToLoad.src = imageSource;
        }
      });
    });
  }

  const hasClones =
    _.options.infinite === true &&
    _.options.fade === false &&
    _.slideCount > _.options.slidesToShow;

  if (_.options.centerMode === true) {
    if (hasClones) {
      rangeStart = Math.floor(_.currentSlide + (_.options.slidesToShow / 2 + 1));
      rangeEnd = Math.ceil(rangeStart + _.options.slidesToShow + 2);
    } else {
      rangeStart = Math.max(0, Math.floor(_.currentSlide - (_.options.slidesToShow / 2 + 1)));
      rangeEnd = Math.ceil(2 + (_.options.slidesToShow / 2 + 1) + _.currentSlide);
    }
  } else {
    rangeStart = hasClones ? _.options.slidesToShow + _.currentSlide : _.currentSlide;
    rangeEnd = Math.ceil(rangeStart + _.options.slidesToShow);

    if (_.options.fade === true) {
      if (rangeStart > 0) rangeStart--;
      if (rangeEnd <= _.slideCount) rangeEnd++;
    }
  }

  const allSlides = DOM.find(_.$slider, '.slick-slide');
  const loadRange = allSlides.slice(Math.max(0, rangeStart), rangeEnd);

  if (_.options.lazyLoad === 'anticipated' && allSlides.length > 0) {
    let prevSlide = rangeStart - 1;
    let nextSlide = rangeEnd;

    for (let i = 0; i < _.options.slidesToScroll; i++) {
      if (prevSlide < 0) prevSlide = allSlides.length - 1;
      if (allSlides[prevSlide]) loadRange.push(allSlides[prevSlide]);
      if (allSlides[nextSlide]) loadRange.push(allSlides[nextSlide]);
      prevSlide--;
      nextSlide++;
    }
  }

  loadImages(loadRange);

  if (_.slideCount <= _.options.slidesToShow) {
    loadImages(allSlides);
  } else if (hasClones && _.currentSlide >= _.slideCount - _.options.slidesToShow) {
    const clonedSlides = DOM.find(_.$slider, '.slick-cloned');
    const cloneRange = clonedSlides.slice(0, _.options.slidesToShow);
    loadImages(cloneRange);
  } else if (hasClones && _.currentSlide === 0) {
    const clonedSlides = DOM.find(_.$slider, '.slick-cloned');
    const cloneRange = clonedSlides.slice(_.options.slidesToShow * -1);
    loadImages(cloneRange);
  }
}

/**
 * Progressive lazy load
 */
export function progressiveLazyLoad(this: Slick, tryCount = 1): void {
  const _ = this;

  if (_.unslicked) return;

  const imgsToLoad = DOM.find(_.$slider, 'img[data-lazy]');

  if (imgsToLoad.length) {
    const image = imgsToLoad[0];
    const imageSource = image.getAttribute('data-lazy');
    const imageSrcSet = image.getAttribute('data-srcset');
    const imageSizes = image.getAttribute('data-sizes') || _.$slider.getAttribute('data-sizes');
    const imageToLoad = document.createElement('img');

    imageToLoad.onload = () => {
      if (_.unslicked) return;

      if (imageSrcSet) {
        image.setAttribute('srcset', imageSrcSet);
        if (imageSizes) {
          image.setAttribute('sizes', imageSizes);
        }
      }

      if (imageSource) {
        image.setAttribute('src', imageSource);
      }

      DOM.removeAttributes(image, 'data-lazy', 'data-srcset', 'data-sizes');
      DOM.removeClass(image, 'slick-loading');

      if (_.options.adaptiveHeight === true) {
        _.setPosition();
      }

      EventManager.trigger(_.$slider, 'lazyLoaded', [_, image, imageSource]);
      _.progressiveLazyLoad();
    };

    imageToLoad.onerror = () => {
      if (_.unslicked) return;

      if (tryCount < 3) {
        setTimeout(() => {
          if (!_.unslicked) {
            _.progressiveLazyLoad(tryCount + 1);
          }
        }, 500);
      } else {
        DOM.removeAttributes(image, 'data-lazy');
        DOM.removeClass(image, 'slick-loading');
        DOM.addClass(image, 'slick-lazyload-error');

        EventManager.trigger(_.$slider, 'lazyLoadError', [_, image, imageSource]);
        _.progressiveLazyLoad();
      }
    };

    if (imageSrcSet) {
      imageToLoad.srcset = imageSrcSet;
      if (imageSizes) {
        imageToLoad.sizes = imageSizes;
      }
    }
    if (imageSource) {
      imageToLoad.src = imageSource;
    }
  } else {
    EventManager.trigger(_.$slider, 'allImagesLoaded', [_]);
  }
}
