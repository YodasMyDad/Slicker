/**
 * DOM Utility Functions
 * Replaces jQuery DOM manipulation methods
 */
/**
 * Convert string HTML to HTMLElement
 */
export declare function createElementFromHTML(html: string): HTMLElement;
/**
 * Check if string is HTML
 */
export declare function isHTML(str: string): boolean;
/**
 * Get element from selector or element
 */
export declare function getElement(selector: string | HTMLElement | null | undefined): HTMLElement | null;
/**
 * Get elements from selector, element, NodeList, HTMLCollection, or array
 */
export declare function getElements(selector: string | HTMLElement | NodeList | HTMLCollection | HTMLElement[] | null | undefined): HTMLElement[];
/**
 * Get/Set element attributes
 */
export declare function setAttributes(element: HTMLElement | null | undefined, attributes: Record<string, string | number>): void;
export declare function removeAttributes(element: HTMLElement | null | undefined, ...attributes: string[]): void;
/**
 * Add/Remove classes
 */
export declare function addClass(element: HTMLElement | HTMLElement[] | null | undefined, ...classes: string[]): void;
export declare function removeClass(element: HTMLElement | HTMLElement[] | null | undefined, ...classes: string[]): void;
export declare function hasClass(element: HTMLElement | null | undefined, className: string): boolean;
/**
 * CSS manipulation
 */
export declare function setCSS(element: HTMLElement | HTMLElement[] | null | undefined, styles: Partial<CSSStyleDeclaration> | Record<string, string>): void;
export declare function getCSS(element: HTMLElement | null | undefined, property: string): string;
/**
 * Element dimensions
 */
export declare function outerWidth(element: HTMLElement | null | undefined, includeMargin?: boolean): number;
export declare function outerHeight(element: HTMLElement | null | undefined, includeMargin?: boolean): number;
/**
 * Get inner width (content box, excluding padding/border) - matches jQuery .width()
 * This properly handles box-sizing: border-box by subtracting padding/border
 */
export declare function width(element: HTMLElement | null | undefined): number;
/**
 * Get inner height (content box, excluding padding/border) - matches jQuery .height()
 * This properly handles box-sizing: border-box by subtracting padding/border
 */
export declare function height(element: HTMLElement | null | undefined): number;
/**
 * DOM traversal
 */
export declare function children(element: HTMLElement | null | undefined, selector?: string): HTMLElement[];
export declare function find(element: HTMLElement | null | undefined, selector: string): HTMLElement[];
export declare function findOne(element: HTMLElement | null | undefined, selector: string): HTMLElement | null;
export declare function closest(element: Element | null | undefined, selector: string): HTMLElement | null;
export declare function parent(element: HTMLElement | null | undefined): HTMLElement | null;
export declare function siblings(element: HTMLElement | null | undefined): HTMLElement[];
/**
 * DOM manipulation
 */
export declare function append(parentEl: HTMLElement | null | undefined, child: HTMLElement | string): void;
export declare function prepend(parentEl: HTMLElement | null | undefined, child: HTMLElement | string): void;
export declare function insertBefore(newElement: HTMLElement, referenceElement: HTMLElement | null | undefined): void;
export declare function insertAfter(newElement: HTMLElement, referenceElement: HTMLElement | null | undefined): void;
export declare function remove(element: HTMLElement | HTMLElement[] | null | undefined): void;
export declare function detach(element: HTMLElement): HTMLElement;
export declare function empty(element: HTMLElement | null | undefined): void;
/**
 * Clone element
 */
export declare function clone(element: HTMLElement, deep?: boolean): HTMLElement;
/**
 * Wrap elements
 */
export declare function wrapAll(elements: HTMLElement[], wrapper: string | HTMLElement): HTMLElement;
export declare function wrap(element: HTMLElement, wrapper: string | HTMLElement): HTMLElement;
/**
 * Check element state
 */
export declare function is(element: Element | null | undefined, selector: string): boolean;
export declare function index(element: HTMLElement | null | undefined): number;
export declare function setData(element: HTMLElement | null | undefined, key: string, value: any): void;
export declare function getData(element: HTMLElement | null | undefined, key: string): any;
export declare function removeData(element: HTMLElement | null | undefined, key?: string): void;
/**
 * Focus management
 */
export declare function focus(element: HTMLElement | null | undefined): void;
export declare function trigger(element: HTMLElement | null | undefined, eventName: string): void;
