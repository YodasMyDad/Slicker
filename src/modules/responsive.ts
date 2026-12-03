/**
 * Responsive Module
 * Handles responsive breakpoints
 */

import type { Slick } from '../core/SlickComplete';
import type { SlickOptions } from '../types';
import { sanitizeOptions } from '../core/defaults';
import { EventManager } from './events';

/**
 * Check responsive breakpoints
 */
export function checkResponsive(this: Slick, initial?: boolean, forceUpdate?: boolean): void {
  const _ = this;

  // Prevent nested responsive changes during a responsive refresh cycle
  if (_.inResponsiveRefresh) {
    return;
  }

  const sliderWidth = _.$slider.offsetWidth;
  const windowWidth = window.innerWidth || document.documentElement.clientWidth || 0;

  let respondToWidth: number;

  if (_.respondTo === 'window') {
    respondToWidth = windowWidth;
  } else if (_.respondTo === 'slider') {
    respondToWidth = sliderWidth;
  } else if (_.respondTo === 'min') {
    respondToWidth = Math.min(windowWidth, sliderWidth);
  } else {
    respondToWidth = windowWidth;
  }

  if (
    _.options.responsive &&
    _.options.responsive.length &&
    _.options.responsive !== null
  ) {
    let targetBreakpoint: number | null = null;
    let triggerBreakpoint: number | null | false = false;

    for (const breakpoint of _.breakpoints) {
      if (_.originalSettings.mobileFirst === false) {
        if (respondToWidth < breakpoint) {
          targetBreakpoint = breakpoint;
        }
      } else {
        if (respondToWidth > breakpoint) {
          targetBreakpoint = breakpoint;
        }
      }
    }

    const applyBreakpoint = (bp: number) => {
      _.activeBreakpoint = bp;
      const breakpointSettings = _.breakpointSettings[bp];

      if (breakpointSettings === 'unslick') {
        _.unslick(bp);
      } else {
        _.options = {
          ..._.originalSettings,
          ...(breakpointSettings as Partial<SlickOptions>)
        } as SlickOptions;
        sanitizeOptions(_.options);

        if (initial === true) {
          _.currentSlide = _.options.initialSlide;
        }

        _.inResponsiveRefresh = true;
        try {
          _.refresh(initial);
        } finally {
          _.inResponsiveRefresh = false;
        }
      }
      triggerBreakpoint = bp;
    };

    if (targetBreakpoint !== null) {
      if (_.activeBreakpoint !== null) {
        if (targetBreakpoint !== _.activeBreakpoint || forceUpdate) {
          applyBreakpoint(targetBreakpoint);
        }
      } else {
        applyBreakpoint(targetBreakpoint);
      }
    } else if (_.activeBreakpoint !== null) {
      _.activeBreakpoint = null;
      // Clone originalSettings so mutations to _.options never corrupt originalSettings
      _.options = { ..._.originalSettings };
      sanitizeOptions(_.options);

      if (initial === true) {
        _.currentSlide = _.options.initialSlide;
      }

      _.inResponsiveRefresh = true;
      try {
        _.refresh(initial);
      } finally {
        _.inResponsiveRefresh = false;
      }

      triggerBreakpoint = targetBreakpoint;
    }

    // Only trigger breakpoint event during an actual resize/break, not on initial load
    if (!initial && triggerBreakpoint !== false) {
      EventManager.trigger(_.$slider, 'breakpoint', [_, triggerBreakpoint]);
    }
  }
}
