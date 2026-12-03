/**
 * DOM Utility Functions
 * Replaces jQuery DOM manipulation methods
 */

/**
 * Convert string HTML to HTMLElement
 */
export function createElementFromHTML(html: string): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return (template.content.firstElementChild || template.content.firstChild) as HTMLElement;
}

/**
 * Check if string is HTML
 */
export function isHTML(str: string): boolean {
  const htmlExpr = /^(?:\s*(<[\w\W]+>)[^>]*)$/;
  return htmlExpr.test(str);
}

/**
 * Get element from selector or element
 */
export function getElement(selector: string | HTMLElement | null | undefined): HTMLElement | null {
  if (!selector) return null;
  if (typeof selector === 'string') {
    return document.querySelector(selector);
  }
  return selector;
}

/**
 * Get elements from selector, element, NodeList, HTMLCollection, or array
 */
export function getElements(
  selector: string | HTMLElement | NodeList | HTMLCollection | HTMLElement[] | null | undefined
): HTMLElement[] {
  if (!selector) return [];
  if (typeof selector === 'string') {
    return Array.from(document.querySelectorAll(selector)) as HTMLElement[];
  }
  if (Array.isArray(selector)) {
    return selector.filter((el): el is HTMLElement => el instanceof HTMLElement);
  }
  if (
    (typeof NodeList !== 'undefined' && selector instanceof NodeList) ||
    (typeof HTMLCollection !== 'undefined' && selector instanceof HTMLCollection)
  ) {
    return Array.from(selector).filter((el): el is HTMLElement => el instanceof HTMLElement);
  }
  return selector instanceof HTMLElement ? [selector] : [];
}

/**
 * Split space-separated class tokens safely
 */
function normalizeClasses(classes: string[]): string[] {
  const tokens: string[] = [];
  for (const cls of classes) {
    if (!cls) continue;
    const parts = cls.trim().split(/\s+/);
    for (const part of parts) {
      if (part) tokens.push(part);
    }
  }
  return tokens;
}

/**
 * Get/Set element attributes
 */
export function setAttributes(
  element: HTMLElement | null | undefined,
  attributes: Record<string, string | number>
): void {
  if (!element) return;
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, String(value));
  });
}

export function removeAttributes(
  element: HTMLElement | null | undefined,
  ...attributes: string[]
): void {
  if (!element) return;
  attributes.forEach(attr => element.removeAttribute(attr));
}

/**
 * Add/Remove classes
 */
export function addClass(
  element: HTMLElement | HTMLElement[] | null | undefined,
  ...classes: string[]
): void {
  if (!element) return;
  const tokens = normalizeClasses(classes);
  if (tokens.length === 0) return;
  const elements = Array.isArray(element) ? element : [element];
  elements.forEach(el => el?.classList.add(...tokens));
}

export function removeClass(
  element: HTMLElement | HTMLElement[] | null | undefined,
  ...classes: string[]
): void {
  if (!element) return;
  const tokens = normalizeClasses(classes);
  if (tokens.length === 0) return;
  const elements = Array.isArray(element) ? element : [element];
  elements.forEach(el => el?.classList.remove(...tokens));
}

export function hasClass(element: HTMLElement | null | undefined, className: string): boolean {
  if (!element) return false;
  return element.classList.contains(className);
}

/**
 * CSS manipulation
 */
export function setCSS(
  element: HTMLElement | HTMLElement[] | null | undefined,
  styles: Partial<CSSStyleDeclaration> | Record<string, string>
): void {
  if (!element) return;
  const elements = Array.isArray(element) ? element : [element];
  elements.forEach(el => {
    if (el) {
      Object.entries(styles).forEach(([key, value]) => {
        (el.style as any)[key] = value;
      });
    }
  });
}

export function getCSS(element: HTMLElement | null | undefined, property: string): string {
  if (!element) return '';
  return window.getComputedStyle(element).getPropertyValue(property);
}

/**
 * Element dimensions
 */
export function outerWidth(element: HTMLElement | null | undefined, includeMargin = false): number {
  if (!element) return 0;
  let total = element.offsetWidth;
  if (includeMargin) {
    const style = window.getComputedStyle(element);
    total += (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0);
  }
  return total;
}

export function outerHeight(element: HTMLElement | null | undefined, includeMargin = false): number {
  if (!element) return 0;
  let total = element.offsetHeight;
  if (includeMargin) {
    const style = window.getComputedStyle(element);
    total += (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
  }
  return total;
}

/**
 * Get inner width (content box, excluding padding/border) - matches jQuery .width()
 * This properly handles box-sizing: border-box by subtracting padding/border
 */
export function width(element: HTMLElement | null | undefined): number {
  if (!element) return 0;
  const style = window.getComputedStyle(element);
  let val = parseFloat(style.width);

  if (isNaN(val)) {
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const paddingRight = parseFloat(style.paddingRight) || 0;
    return Math.max(0, element.clientWidth - paddingLeft - paddingRight);
  }

  // If box-sizing is border-box, computed width includes padding and border
  if (style.boxSizing === 'border-box') {
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const paddingRight = parseFloat(style.paddingRight) || 0;
    const borderLeft = parseFloat(style.borderLeftWidth) || 0;
    const borderRight = parseFloat(style.borderRightWidth) || 0;
    val = val - paddingLeft - paddingRight - borderLeft - borderRight;
  }

  return Math.max(0, val);
}

/**
 * Get inner height (content box, excluding padding/border) - matches jQuery .height()
 * This properly handles box-sizing: border-box by subtracting padding/border
 */
export function height(element: HTMLElement | null | undefined): number {
  if (!element) return 0;
  const style = window.getComputedStyle(element);
  let val = parseFloat(style.height);

  if (isNaN(val)) {
    const paddingTop = parseFloat(style.paddingTop) || 0;
    const paddingBottom = parseFloat(style.paddingBottom) || 0;
    return Math.max(0, element.clientHeight - paddingTop - paddingBottom);
  }

  if (style.boxSizing === 'border-box') {
    const paddingTop = parseFloat(style.paddingTop) || 0;
    const paddingBottom = parseFloat(style.paddingBottom) || 0;
    const borderTop = parseFloat(style.borderTopWidth) || 0;
    const borderBottom = parseFloat(style.borderBottomWidth) || 0;
    val = val - paddingTop - paddingBottom - borderTop - borderBottom;
  }

  return Math.max(0, val);
}

/**
 * DOM traversal
 */
export function children(element: HTMLElement | null | undefined, selector?: string): HTMLElement[] {
  if (!element) return [];
  const childElements = Array.from(element.children) as HTMLElement[];
  if (selector) {
    return childElements.filter(child => child.matches(selector));
  }
  return childElements;
}

export function find(element: HTMLElement | null | undefined, selector: string): HTMLElement[] {
  if (!element) return [];
  return Array.from(element.querySelectorAll(selector));
}

export function findOne(element: HTMLElement | null | undefined, selector: string): HTMLElement | null {
  if (!element) return null;
  return element.querySelector(selector);
}

export function closest(element: Element | null | undefined, selector: string): HTMLElement | null {
  if (!element || typeof element.closest !== 'function') return null;
  return element.closest(selector) as HTMLElement | null;
}

export function parent(element: HTMLElement | null | undefined): HTMLElement | null {
  return element ? element.parentElement : null;
}

export function siblings(element: HTMLElement | null | undefined): HTMLElement[] {
  if (!element || !element.parentElement) return [];
  return Array.from(element.parentElement.children).filter(
    child => child !== element
  ) as HTMLElement[];
}

/**
 * DOM manipulation
 */
export function append(parentEl: HTMLElement | null | undefined, child: HTMLElement | string): void {
  if (!parentEl) return;
  if (typeof child === 'string') {
    parentEl.insertAdjacentHTML('beforeend', child);
  } else if (child) {
    parentEl.appendChild(child);
  }
}

export function prepend(parentEl: HTMLElement | null | undefined, child: HTMLElement | string): void {
  if (!parentEl) return;
  if (typeof child === 'string') {
    parentEl.insertAdjacentHTML('afterbegin', child);
  } else if (child) {
    parentEl.insertBefore(child, parentEl.firstChild);
  }
}

export function insertBefore(
  newElement: HTMLElement,
  referenceElement: HTMLElement | null | undefined
): void {
  referenceElement?.parentNode?.insertBefore(newElement, referenceElement);
}

export function insertAfter(
  newElement: HTMLElement,
  referenceElement: HTMLElement | null | undefined
): void {
  referenceElement?.parentNode?.insertBefore(newElement, referenceElement.nextSibling);
}

export function remove(element: HTMLElement | HTMLElement[] | null | undefined): void {
  if (!element) return;
  const elements = Array.isArray(element) ? element : [element];
  elements.forEach(el => el?.parentNode?.removeChild(el));
}

export function detach(element: HTMLElement): HTMLElement {
  element.parentNode?.removeChild(element);
  return element;
}

export function empty(element: HTMLElement | null | undefined): void {
  if (!element) return;
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

/**
 * Clone element
 */
export function clone(element: HTMLElement, deep = true): HTMLElement {
  return element.cloneNode(deep) as HTMLElement;
}

/**
 * Wrap elements
 */
export function wrapAll(elements: HTMLElement[], wrapper: string | HTMLElement): HTMLElement {
  const wrapperElement = typeof wrapper === 'string'
    ? createElementFromHTML(wrapper)
    : wrapper;

  if (elements.length > 0) {
    const parentEl = elements[0].parentNode;
    const referenceNode = elements[0];

    if (parentEl) {
      parentEl.insertBefore(wrapperElement, referenceNode);
    }

    elements.forEach(el => wrapperElement.appendChild(el));
  }

  return wrapperElement;
}

export function wrap(element: HTMLElement, wrapper: string | HTMLElement): HTMLElement {
  const wrapperElement = typeof wrapper === 'string'
    ? createElementFromHTML(wrapper)
    : wrapper;

  element.parentNode?.insertBefore(wrapperElement, element);
  wrapperElement.appendChild(element);

  return wrapperElement;
}

/**
 * Check element state
 */
export function is(element: Element | null | undefined, selector: string): boolean {
  if (!element || typeof element.matches !== 'function') return false;
  return element.matches(selector);
}

export function index(element: HTMLElement | null | undefined): number {
  if (!element || !element.parentElement) return -1;
  return Array.from(element.parentElement.children).indexOf(element);
}

/**
 * Data attributes (in-memory storage with HTML data-* attribute fallback, matching jQuery .data())
 */
const dataStore = new WeakMap<HTMLElement, Record<string, any>>();

function toKebabCase(str: string): string {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase();
}

function parseDataValue(raw: string): any {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (trimmed !== '' && !isNaN(Number(trimmed))) return Number(trimmed);
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return raw;
    }
  }
  return raw;
}

export function setData(element: HTMLElement | null | undefined, key: string, value: any): void {
  if (!element) return;
  if (!dataStore.has(element)) {
    dataStore.set(element, {});
  }
  const data = dataStore.get(element)!;
  data[key] = value;
}

export function getData(element: HTMLElement | null | undefined, key: string): any {
  if (!element) return undefined;
  const data = dataStore.get(element);
  if (data && key in data) {
    return data[key];
  }

  const attrName = `data-${toKebabCase(key)}`;
  if (element.hasAttribute(attrName)) {
    const raw = element.getAttribute(attrName);
    if (raw !== null) {
      return parseDataValue(raw);
    }
  }

  return undefined;
}

export function removeData(element: HTMLElement | null | undefined, key?: string): void {
  if (!element) return;
  if (!key) {
    dataStore.delete(element);
    return;
  }
  const data = dataStore.get(element);
  if (data) {
    delete data[key];
  }
}

/**
 * Focus management
 */
export function focus(element: HTMLElement | null | undefined): void {
  element?.focus();
}

export function trigger(element: HTMLElement | null | undefined, eventName: string): void {
  if (!element) return;
  const event = new Event(eventName, { bubbles: true });
  element.dispatchEvent(event);
}
