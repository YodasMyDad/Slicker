/**
 * CSS and Animation Utilities
 * Handles transforms, transitions, and animations
 */

export interface TransformSupport {
  transform: boolean;
  transition: boolean;
  transformType: string | null;
  transitionType: string | null;
  animType: string | null;
}

/**
 * Detect CSS transform and transition support
 */
export function detectTransformSupport(): TransformSupport {
  const support: TransformSupport = {
    transform: false,
    transition: false,
    transformType: null,
    transitionType: null,
    animType: null
  };

  if (typeof document === 'undefined') {
    return support;
  }

  const styleTarget = document.body || document.documentElement;
  if (!styleTarget) {
    return support;
  }

  const bodyStyle = styleTarget.style;

  // Check for transform support
  if (bodyStyle.transform !== undefined) {
    support.transform = true;
    support.transformType = 'transform';
    support.animType = 'transform';
  } else if ((bodyStyle as any).webkitTransform !== undefined) {
    support.transform = true;
    support.transformType = '-webkit-transform';
    support.animType = 'webkitTransform';
  } else if ((bodyStyle as any).MozTransform !== undefined) {
    support.transform = true;
    support.transformType = '-moz-transform';
    support.animType = 'MozTransform';
  } else if ((bodyStyle as any).msTransform !== undefined) {
    support.transform = true;
    support.transformType = '-ms-transform';
    support.animType = 'msTransform';
  } else if ((bodyStyle as any).OTransform !== undefined) {
    support.transform = true;
    support.transformType = '-o-transform';
    support.animType = 'OTransform';
  }

  // Check for transition support
  if (bodyStyle.transition !== undefined) {
    support.transition = true;
    support.transitionType = 'transition';
  } else if ((bodyStyle as any).webkitTransition !== undefined) {
    support.transition = true;
    support.transitionType = 'webkitTransition';
  } else if ((bodyStyle as any).MozTransition !== undefined) {
    support.transition = true;
    support.transitionType = 'MozTransition';
  } else if ((bodyStyle as any).msTransition !== undefined) {
    support.transition = true;
    support.transitionType = 'msTransition';
  } else if ((bodyStyle as any).OTransition !== undefined) {
    support.transition = true;
    support.transitionType = 'OTransition';
  }

  // Check for perspective support (needed for 3D transforms on legacy prefixed browsers)
  const perspectiveProperty = (bodyStyle as any).perspectiveProperty;
  const webkitPerspective = (bodyStyle as any).webkitPerspective;
  const MozPerspective = (bodyStyle as any).MozPerspective;

  if (support.animType === 'OTransform' &&
      perspectiveProperty === undefined &&
      webkitPerspective === undefined) {
    support.animType = null;
  }
  if (support.animType === 'MozTransform' &&
      perspectiveProperty === undefined &&
      MozPerspective === undefined) {
    support.animType = null;
  }
  if (support.animType === 'webkitTransform' &&
      perspectiveProperty === undefined &&
      webkitPerspective === undefined) {
    support.animType = null;
  }

  return support;
}

/**
 * Set CSS transform
 */
export function setTransform(element: HTMLElement, value: string, transformType: string): void {
  (element.style as any)[transformType] = value;
}

/**
 * Set CSS transition
 */
export function setTransition(element: HTMLElement, value: string, transitionType: string): void {
  (element.style as any)[transitionType] = value;
}

/**
 * Remove CSS transition
 */
export function removeTransition(element: HTMLElement, transitionType: string): void {
  (element.style as any)[transitionType] = '';
}

/**
 * Easing function mapping (jQuery easing to CSS easing)
 */
export const easingMap: Record<string, string> = {
  'linear': 'linear',
  'swing': 'ease',
  'ease': 'ease',
  'ease-in': 'ease-in',
  'ease-out': 'ease-out',
  'ease-in-out': 'ease-in-out'
};

export function getEasing(easing: string): string {
  return easingMap[easing] || easing;
}

/**
 * Apply numeric easing curve for RAF animations
 */
export function applyEasingCurve(progress: number, easing: string): number {
  switch (easing) {
    case 'linear':
      return progress;
    case 'ease-in':
      return progress * progress;
    case 'ease-out':
      return progress * (2 - progress);
    case 'swing':
      return 0.5 - Math.cos(progress * Math.PI) / 2;
    case 'ease':
    case 'ease-in-out':
      return progress < 0.5
        ? 2 * progress * progress
        : -1 + (4 - 2 * progress) * progress;
    default:
      return progress;
  }
}

/**
 * Animate using CSS transitions
 * Returns a cancel function to abort the transition cleanup cleanly
 */
export interface AnimateOptions {
  duration: number;
  easing: string;
  complete?: () => void;
}

export function animateCSS(
  element: HTMLElement,
  props: Partial<CSSStyleDeclaration>,
  options: AnimateOptions,
  transitionType: string
): () => void {
  const { duration, easing, complete } = options;

  if (duration <= 0) {
    removeTransition(element, transitionType);
    Object.entries(props).forEach(([key, value]) => {
      if (value !== undefined) {
        (element.style as any)[key] = value;
      }
    });
    complete?.();
    return () => {};
  }

  // Build transition string
  const transitions = Object.keys(props).map(prop => {
    const cssProp = prop.replace(/([A-Z])/g, '-$1').toLowerCase();
    return `${cssProp} ${duration}ms ${getEasing(easing)}`;
  }).join(', ');

  // Set transition
  setTransition(element, transitions, transitionType);

  // Apply properties
  Object.entries(props).forEach(([key, value]) => {
    if (value !== undefined) {
      (element.style as any)[key] = value;
    }
  });

  let completed = false;
  const finish = (invokeComplete: boolean) => {
    if (completed) return;
    completed = true;
    element.removeEventListener('transitionend', onTransitionEnd);
    element.removeEventListener('webkitTransitionEnd', onTransitionEnd);
    clearTimeout(fallbackTimeout);
    removeTransition(element, transitionType);
    if (invokeComplete && complete) {
      complete();
    }
  };

  const onTransitionEnd = (event: Event) => {
    // Ignore transitionend events bubbling up from descendant elements
    if (event.target !== element) return;
    finish(true);
  };

  element.addEventListener('transitionend', onTransitionEnd);
  element.addEventListener('webkitTransitionEnd', onTransitionEnd);

  // Fallback timeout in case transitionend doesn't fire (e.g. unchanged value or hidden tab)
  const fallbackTimeout = window.setTimeout(() => {
    finish(true);
  }, duration + 50);

  return () => finish(false);
}

/**
 * Animate using requestAnimationFrame (fallback for browsers without CSS transitions)
 * Returns a cancel function to stop the animation loop
 */
export function animateRAF(
  element: HTMLElement,
  props: Record<string, number>,
  options: AnimateOptions
): () => void {
  const { duration, easing, complete } = options;

  if (duration <= 0) {
    Object.entries(props).forEach(([key, endValue]) => {
      (element.style as any)[key] = `${Math.ceil(endValue)}px`;
    });
    complete?.();
    return () => {};
  }

  const startTime = performance.now();
  const startValues: Record<string, number> = {};

  // Get initial values
  Object.keys(props).forEach(key => {
    const currentValue = (element.style as any)[key];
    startValues[key] = parseFloat(currentValue) || 0;
  });

  let rafId = 0;
  let cancelled = false;

  function animate(currentTime: number) {
    if (cancelled) return;
    const elapsed = Math.max(0, currentTime - startTime);
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = applyEasingCurve(progress, easing);

    // Update properties
    Object.entries(props).forEach(([key, endValue]) => {
      const startValue = startValues[key];
      const currentValue = startValue + (endValue - startValue) * easedProgress;
      (element.style as any)[key] = `${Math.ceil(currentValue)}px`;
    });

    if (progress < 1) {
      rafId = requestAnimationFrame(animate);
    } else if (complete) {
      complete();
    }
  }

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
}

/**
 * Fade animation
 * Returns a cancel function to stop the animation loop
 */
export function fade(
  element: HTMLElement,
  opacity: number,
  duration: number,
  callback?: () => void
): () => void {
  if (duration <= 0) {
    element.style.opacity = String(opacity);
    callback?.();
    return () => {};
  }

  const start = parseFloat(window.getComputedStyle(element).opacity) || 0;
  const startTime = performance.now();
  let rafId = 0;
  let cancelled = false;

  function animate(currentTime: number) {
    if (cancelled) return;
    const elapsed = Math.max(0, currentTime - startTime);
    const progress = Math.min(elapsed / duration, 1);

    element.style.opacity = String(start + (opacity - start) * progress);

    if (progress < 1) {
      rafId = requestAnimationFrame(animate);
    } else if (callback) {
      callback();
    }
  }

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
}
