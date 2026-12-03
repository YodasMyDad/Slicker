import type { SlickOptions, SlickState } from '../types';
/**
 * Default Slick options
 * Matches original jQuery Slick configuration
 */
export declare const defaultOptions: SlickOptions;
/**
 * Create a fresh initial state object per slider instance
 * Prevents sharing mutable arrays/objects ($slides, touchObject) across instances
 */
export declare function createInitialState(): SlickState;
/**
 * Initial state snapshot (kept for backwards compatibility)
 */
export declare const initialState: SlickState;
/**
 * Sanitize numeric options to prevent invalid math or infinite loops
 */
export declare function sanitizeOptions(options: SlickOptions): void;
