/**
 * Slicker Carousel - Vanilla TypeScript
 * Main entry point for the Slicker rewrite
 */

import { Slick as SlickClass } from './core/SlickComplete';
import type { SlickOptions, SlickSelector } from './types';
import * as DOM from './utils/dom';

// Export types
export * from './types';
export { SlickClass as SlickCore };

/**
 * Helper function to initialize Slicker on element(s)
 * Mimics jQuery plugin behavior
 */
function init(selector: HTMLElement, options?: Partial<SlickOptions>): SlickClass;
function init(
  selector: SlickSelector | null | undefined,
  options?: Partial<SlickOptions>
): SlickClass | SlickClass[];
function init(
  selector: SlickSelector | null | undefined,
  options?: Partial<SlickOptions>
): SlickClass | SlickClass[] {
  const elements = DOM.getElements(selector);

  const instances = elements.map(element => {
    // Return existing instance if already initialized to avoid corrupting live DOM
    if (DOM.hasClass(element, 'slick-initialized') && (element as any).slicker) {
      return (element as any).slicker as SlickClass;
    }
    const instance = new SlickClass(element, options);
    (element as any).slicker = instance;
    (element as any).slick = (element as any).slick || instance;
    return instance;
  });

  return instances.length === 1 ? instances[0] : instances;
}

// Create the main export object with both constructor and helper
const Slicker = Object.assign(SlickClass, { init });

// Expose both named and default exports
export { Slicker };
export { Slicker as Slick }; // Legacy alias for compatibility

// Default export
export default Slicker;

// For UMD/browser global
if (typeof window !== 'undefined') {
  (window as any).Slicker = Slicker;
  (window as any).Slick = (window as any).Slick || Slicker;
}
