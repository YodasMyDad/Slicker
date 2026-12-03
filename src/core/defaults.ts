import type { SlickOptions, SlickState } from '../types';

/**
 * Default Slick options
 * Matches original jQuery Slick configuration
 */
export const defaultOptions: SlickOptions = {
  accessibility: true,
  adaptiveHeight: false,
  appendArrows: null as any, // Will be set to slider element in constructor
  appendDots: null as any, // Will be set to slider element in constructor
  arrows: true,
  asNavFor: null,
  prevArrow: '<button class="slick-prev" aria-label="Previous" type="button">Previous</button>',
  nextArrow: '<button class="slick-next" aria-label="Next" type="button">Next</button>',
  autoplay: false,
  autoplaySpeed: 3000,
  centerMode: false,
  centerPadding: '50px',
  cssEase: 'ease',
  customPaging: (_slider: any, i: number): HTMLElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(i + 1);
    return button;
  },
  dots: false,
  dotsClass: 'slick-dots',
  draggable: true,
  easing: 'linear',
  edgeFriction: 0.35,
  fade: false,
  focusOnSelect: false,
  focusOnChange: false,
  infinite: true,
  initialSlide: 0,
  lazyLoad: 'ondemand',
  mobileFirst: false,
  pauseOnHover: true,
  pauseOnFocus: true,
  pauseOnDotsHover: false,
  respondTo: 'window',
  responsive: null,
  rows: 1,
  rtl: false,
  slide: '',
  slidesPerRow: 1,
  slidesToShow: 1,
  slidesToScroll: 1,
  speed: 500,
  swipe: true,
  swipeToSlide: false,
  touchMove: true,
  touchThreshold: 5,
  useCSS: true,
  useTransform: true,
  variableWidth: false,
  vertical: false,
  verticalSwiping: false,
  waitForAnimate: true,
  zIndex: 1000
};

/**
 * Create a fresh initial state object per slider instance
 * Prevents sharing mutable arrays/objects ($slides, touchObject) across instances
 */
export function createInitialState(): SlickState {
  return {
    animating: false,
    dragging: false,
    autoPlayTimer: null,
    currentDirection: 0,
    currentLeft: null,
    currentSlide: 0,
    direction: 1,
    $dots: null,
    listWidth: null,
    listHeight: null,
    loadIndex: 0,
    $nextArrow: null,
    $prevArrow: null,
    scrolling: false,
    slideCount: null,
    slideWidth: null,
    $slideTrack: null,
    $slides: [],
    sliding: false,
    slideOffset: 0,
    swipeLeft: null,
    swiping: false,
    $list: null,
    touchObject: {},
    transformsEnabled: false,
    unslicked: false
  };
}

/**
 * Initial state snapshot (kept for backwards compatibility)
 */
export const initialState: SlickState = createInitialState();

/**
 * Sanitize numeric options to prevent invalid math or infinite loops
 */
export function sanitizeOptions(options: SlickOptions): void {
  options.slidesToShow = Math.max(1, Math.floor(Number(options.slidesToShow) || 1));
  options.slidesToScroll = Math.max(1, Math.floor(Number(options.slidesToScroll) || 1));
  options.rows = Math.max(0, Math.floor(Number(options.rows ?? 1)));
  options.slidesPerRow = Math.max(1, Math.floor(Number(options.slidesPerRow) || 1));
  options.touchThreshold = Math.max(1, Number(options.touchThreshold) || 5);
  options.speed = Math.max(0, Number(options.speed ?? 500));
  options.autoplaySpeed = Math.max(0, Number(options.autoplaySpeed ?? 3000));
  options.initialSlide = Math.max(0, Math.floor(Number(options.initialSlide) || 0));
}
