/**
 * Dots Module
 * Handles pagination dots
 */
import type { Slick } from '../core/SlickComplete';
/**
 * Build pagination dots
 */
export declare function buildDots(this: Slick): void;
/**
 * Update dots
 */
export declare function updateDots(this: Slick): void;
/**
 * Get dot count (0-based max dot index, matching Slick)
 */
export declare function getDotCount(this: Slick): number;
/**
 * Initialize dot events
 */
export declare function initDotEvents(this: Slick): void;
/**
 * Interrupt autoplay
 */
export declare function interrupt(this: Slick, toggle: boolean): void;
