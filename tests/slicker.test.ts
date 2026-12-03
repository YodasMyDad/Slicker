import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Slicker, { Slick, SlickCore } from '../src/index';

function createSliderMarkup(count = 5, className = 'test-slider', attrs = ''): HTMLElement {
  const container = document.createElement('div');
  const slides = Array.from({ length: count }, (_, i) => `<div class="slide" data-num="${i + 1}">Slide ${i + 1}</div>`).join('');
  container.innerHTML = `<div class="${className}" ${attrs}>${slides}</div>`;
  const slider = container.firstElementChild as HTMLElement;
  document.body.appendChild(slider);

  // Give slider & slides predictable dimensions in jsdom
  Object.defineProperty(slider, 'offsetWidth', { configurable: true, value: 600 });
  Object.defineProperty(slider, 'offsetHeight', { configurable: true, value: 200 });
  slider.style.width = '600px';

  return slider;
}

function mockElementBox(el: HTMLElement, width: number, height: number, offsetLeft = 0, offsetTop = 0) {
  Object.defineProperty(el, 'offsetWidth', { configurable: true, value: width });
  Object.defineProperty(el, 'offsetHeight', { configurable: true, value: height });
  Object.defineProperty(el, 'clientWidth', { configurable: true, value: width });
  Object.defineProperty(el, 'clientHeight', { configurable: true, value: height });
  Object.defineProperty(el, 'offsetLeft', { configurable: true, value: offsetLeft });
  Object.defineProperty(el, 'offsetTop', { configurable: true, value: offsetTop });
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
}

describe('Slicker Carousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1200 });
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  describe('Initialization & State Isolation', () => {
    it('initializes via Slicker.init, new Slicker, and legacy Slick alias', () => {
      const el1 = createSliderMarkup(3, 's1');
      const el2 = createSliderMarkup(3, 's2');
      const el3 = createSliderMarkup(3, 's3');

      const s1 = Slicker.init('.s1') as SlickCore;
      const s2 = new Slicker(el2);
      const s3 = Slick.init(el3);

      expect(s1.slideCount).toBe(3);
      expect(s2.slideCount).toBe(3);
      expect(s3.slideCount).toBe(3);
      expect((el1 as any).slicker).toBe(s1);
      expect((el2 as any).slicker).toBe(s2);
      expect((el2 as any).slick).toBe(s2);
      expect(el1.classList.contains('slick-initialized')).toBe(true);
    });

    it('supports multiple elements, NodeList, empty/null selectors, and prevents double init', () => {
      const el1 = createSliderMarkup(3, 'multi');
      const el2 = createSliderMarkup(4, 'multi');

      const instances = Slicker.init('.multi') as SlickCore[];
      expect(Array.isArray(instances)).toBe(true);
      expect(instances).toHaveLength(2);

      // Re-calling init on an already-initialized element returns the same instance
      const same = Slicker.init(el1);
      expect(same).toBe(instances[0]);
      expect(el1.querySelectorAll('.slick-list')).toHaveLength(1);

      // Null / unmatched selectors return empty array safely
      expect(Slicker.init(null)).toEqual([]);
      expect(Slicker.init('.non-existent')).toEqual([]);

      // NodeList support
      const el3 = createSliderMarkup(2, 'nl');
      const fromNodeList = Slicker.init(document.querySelectorAll<HTMLElement>('.nl'));
      expect(fromNodeList).toBe((el3 as any).slicker);
      expect(el2.classList.contains('slick-initialized')).toBe(true);
    });

    it('parses data-slick and data-slicker JSON HTML attributes', () => {
      const el1 = createSliderMarkup(6, 'data-legacy', `data-slick='{"slidesToShow":4,"slidesToScroll":2,"dots":true}'`);
      const el2 = createSliderMarkup(6, 'data-modern', `data-slicker='{"slidesToShow":3,"infinite":false}'`);

      const s1 = Slicker.init(el1);
      const s2 = Slicker.init(el2);

      expect(s1.slickGetOption('slidesToShow')).toBe(4);
      expect(s1.slickGetOption('slidesToScroll')).toBe(2);
      expect(s1.slickGetOption('dots')).toBe(true);
      expect(s2.slickGetOption('slidesToShow')).toBe(3);
      expect(s2.slickGetOption('infinite')).toBe(false);
    });

    it('isolates mutable state (touchObject and $slides) across instances', () => {
      const el1 = createSliderMarkup(3, 'iso1');
      const el2 = createSliderMarkup(3, 'iso2');

      const s1 = Slicker.init(el1);
      const s2 = Slicker.init(el2);

      s1.touchObject.startX = 123;
      expect(s2.touchObject.startX).toBeUndefined();
      expect(s1.$slides).not.toBe(s2.$slides);
    });

    it('handles empty sliders (0 slides) and invalid numeric options safely', () => {
      const emptyEl = createSliderMarkup(0, 'empty');
      const emptySlider = Slicker.init(emptyEl, {
        dots: true,
        arrows: true,
        slidesToShow: 0,
        slidesToScroll: 0,
        speed: -10
      });

      expect(emptySlider.slideCount).toBe(0);
      expect(emptySlider.options.slidesToShow).toBe(1);
      expect(emptySlider.options.slidesToScroll).toBe(1);
      expect(emptySlider.options.speed).toBe(0);
      expect(() => emptySlider.slickNext()).not.toThrow();
      expect(() => emptySlider.slickPrev()).not.toThrow();
      expect(() => emptySlider.unslick()).not.toThrow();
    });

    it('fires init event on creation', () => {
      const el = createSliderMarkup(3, 'evt-init');
      const onInit = vi.fn();
      el.addEventListener('init', onInit);

      const slider = Slicker.init(el);
      expect(onInit).toHaveBeenCalledTimes(1);
      expect((onInit.mock.calls[0][0] as CustomEvent).detail[0]).toBe(slider);
    });
  });

  describe('Navigation, Wrapping, & Modes', () => {
    it('navigates forward, backward, wraps infinitely, and fires beforeChange/afterChange', () => {
      const el = createSliderMarkup(4, 'nav');
      const events: string[] = [];
      el.addEventListener('beforeChange', (e) => {
        const [, cur, next] = (e as CustomEvent).detail;
        events.push(`before:${cur}->${next}`);
      });
      el.addEventListener('afterChange', (e) => {
        const [, cur] = (e as CustomEvent).detail;
        events.push(`after:${cur}`);
      });

      const slider = Slicker.init(el, { speed: 100, infinite: true });
      expect(slider.slickCurrentSlide()).toBe(0);

      slider.slickNext();
      vi.advanceTimersByTime(100);
      expect(slider.slickCurrentSlide()).toBe(1);

      slider.slickGoTo(3, true);
      expect(slider.slickCurrentSlide()).toBe(3);

      // Wrap forward from 3 -> 0
      slider.slickNext();
      vi.advanceTimersByTime(100);
      expect(slider.slickCurrentSlide()).toBe(0);

      // Wrap backward from 0 -> 3
      slider.slickPrev();
      vi.advanceTimersByTime(100);
      expect(slider.slickCurrentSlide()).toBe(3);

      expect(events).toEqual([
        'before:0->1', 'after:1',
        'before:1->3', 'after:3',
        'before:3->0', 'after:0',
        'before:0->3', 'after:3'
      ]);
    });

    it('enforces bounds and arrow disabled states in non-infinite mode', () => {
      const el = createSliderMarkup(5, 'non-inf');
      const slider = Slicker.init(el, {
        infinite: false,
        slidesToShow: 2,
        slidesToScroll: 1,
        speed: 50
      });

      expect(slider.$prevArrow!.classList.contains('slick-disabled')).toBe(true);
      expect(slider.$prevArrow!.getAttribute('aria-disabled')).toBe('true');
      expect(slider.$nextArrow!.classList.contains('slick-disabled')).toBe(false);

      slider.slickGoTo(3, true);
      expect(slider.slickCurrentSlide()).toBe(3);
      expect(slider.$prevArrow!.classList.contains('slick-disabled')).toBe(false);
      expect(slider.$nextArrow!.classList.contains('slick-disabled')).toBe(true);
      expect(slider.$nextArrow!.getAttribute('aria-disabled')).toBe('true');

      // Trying to go past end stays at 3
      slider.slickNext();
      vi.advanceTimersByTime(50);
      expect(slider.slickCurrentSlide()).toBe(3);
    });

    it('handles centerMode in both infinite and non-infinite modes without mutating slidesToShow', () => {
      const el1 = createSliderMarkup(5, 'center-non-inf');
      const s1 = Slicker.init(el1, {
        centerMode: true,
        infinite: false,
        slidesToShow: 3
      });

      expect(s1.$slides[0].classList.contains('slick-center')).toBe(true);
      expect(s1.$slides[0].classList.contains('slick-active')).toBe(true);
      expect(s1.$slides[0].getAttribute('aria-hidden')).toBe('false');

      const el2 = createSliderMarkup(2, 'center-small');
      const s2 = Slicker.init(el2, {
        centerMode: true,
        slidesToShow: 5
      });
      // Must NOT overwrite options.slidesToShow with slideCount
      expect(s2.options.slidesToShow).toBe(5);
      expect(s2.$slides[0].classList.contains('slick-active')).toBe(true);
    });

    it('handles fade mode with and without animation, and cleans up fade styles on unload', () => {
      const el = createSliderMarkup(3, 'fade');
      const slider = Slicker.init(el, { fade: true, speed: 100 });

      expect(slider.$slides[0].style.opacity).toBe('1');
      expect(slider.$slides[1].style.opacity).toBe('0');

      slider.slickGoTo(2, true);
      expect(slider.$slides[2].style.opacity).toBe('1');
      expect(slider.$slides[0].style.opacity).toBe('0');

      slider.slickPrev();
      vi.advanceTimersByTime(100);
      expect(slider.slickCurrentSlide()).toBe(1);
      expect(slider.$slides[1].style.opacity).toBe('1');
      expect(slider.$slides[2].style.opacity).toBe('0');
      // Outgoing slide transition must be cleaned up
      expect(slider.$slides[2].style.transition).toBe('');

      // Switching fade off via slickSetOption must restore normal slide styles
      slider.slickSetOption('fade', false, true);
      expect(slider.$slides[0].style.opacity).toBe('');
      expect(slider.$slides[0].style.position).toBe('');
    });

    it('does not invert vertical track position when rtl and vertical are both true', () => {
      const el = createSliderMarkup(4, 'vert-rtl');
      const slider = Slicker.init(el, { vertical: true, rtl: true, infinite: false });
      slider.$slides.forEach(s => mockElementBox(s, 600, 100));
      slider.setPosition();

      slider.slickGoTo(1, true);
      expect(slider.$slideTrack!.style.transform).toContain('translate3d(0px, -100px, 0px)');
    });

    it('builds and cleanly unwraps multi-row grids without corrupting nested divs inside slides', () => {
      const el = document.createElement('div');
      el.className = 'grid-slider';
      el.innerHTML = `
        <article class="card"><div><div class="inner-deep">A</div></div></article>
        <article class="card"><div><div class="inner-deep">B</div></div></article>
        <article class="card"><div><div class="inner-deep">C</div></div></article>
        <article class="card"><div><div class="inner-deep">D</div></div></article>
      `;
      document.body.appendChild(el);

      const slider = Slicker.init(el, { rows: 2, slidesPerRow: 2 });
      expect(slider.slideCount).toBe(1);
      // Nested .inner-deep should NOT get inline width: 50%
      const innerDeep = el.querySelector('.inner-deep') as HTMLElement;
      expect(innerDeep.style.width).toBe('');

      slider.unslick();
      const restored = Array.from(el.children);
      expect(restored).toHaveLength(4);
      expect(restored.every(c => c.tagName === 'ARTICLE')).toBe(true);
      expect(el.querySelectorAll('.inner-deep')).toHaveLength(4);
    });
  });

  describe('Arrows & Dots', () => {
    it('supports CSS selector and HTMLElement custom arrows and removes only Slicker-created arrows', () => {
      const prevBtn = document.createElement('button');
      prevBtn.id = 'ext-prev';
      const nextBtn = document.createElement('button');
      nextBtn.id = 'ext-next';
      document.body.append(prevBtn, nextBtn);

      const el = createSliderMarkup(4, 'custom-arrows');
      const slider = Slicker.init(el, {
        prevArrow: '#ext-prev',
        nextArrow: nextBtn,
        speed: 50
      });

      expect(slider.$prevArrow).toBe(prevBtn);
      expect(slider.$nextArrow).toBe(nextBtn);

      nextBtn.click();
      vi.advanceTimersByTime(50);
      expect(slider.slickCurrentSlide()).toBe(1);

      // Destroying keeps external arrow elements in DOM
      slider.unslick();
      expect(document.getElementById('ext-prev')).toBe(prevBtn);
      expect(document.getElementById('ext-next')).toBe(nextBtn);
    });

    it('supports HTML string customPaging and multi-class dotsClass', () => {
      const el = createSliderMarkup(6, 'custom-dots');
      const slider = Slicker.init(el, {
        dots: true,
        dotsClass: 'slick-dots custom-dots extra-class',
        slidesToShow: 2,
        slidesToScroll: 2,
        customPaging: (_s, i) => `<button type="button" class="dot-btn">Page ${i + 1}</button>`
      });

      expect(slider.$dots).not.toBeNull();
      expect(slider.$dots!.classList.contains('slick-dots')).toBe(true);
      expect(slider.$dots!.classList.contains('custom-dots')).toBe(true);
      expect(slider.$dots!.classList.contains('extra-class')).toBe(true);

      const dots = slider.$dots!.querySelectorAll('li');
      expect(dots).toHaveLength(3);
      expect(dots[1].querySelector('button')!.textContent).toBe('Page 2');

      // Clicking 2nd dot jumps to slide index 2 (page 1 * slidesToScroll 2)
      dots[1].click();
      expect(slider.slickCurrentSlide()).toBe(2);
      expect(dots[1].classList.contains('slick-active')).toBe(true);
    });

    it('pauses and resumes autoplay on dot hover when pauseOnDotsHover is true', () => {
      const el = createSliderMarkup(4, 'dots-hover');
      const slider = Slicker.init(el, {
        dots: true,
        autoplay: true,
        autoplaySpeed: 1000,
        pauseOnDotsHover: true
      });

      const firstDotLi = slider.$dots!.querySelector('li')!;
      firstDotLi.dispatchEvent(new MouseEvent('mouseenter'));
      expect(slider.interrupted).toBe(true);

      firstDotLi.dispatchEvent(new MouseEvent('mouseleave'));
      expect(slider.interrupted).toBe(false);
    });
  });

  describe('Dynamic Slides (Add, Remove, Filter)', () => {
    it('adds slides including into an empty slider, removes down to 0, and re-adds cleanly', () => {
      const el = createSliderMarkup(1, 'add-rem');
      const slider = Slicker.init(el, { slidesToShow: 1 });

      expect(slider.slideCount).toBe(1);
      slider.slickAdd('<div class="slide">2</div>');
      expect(slider.slideCount).toBe(2);

      // Remove all slides down to 0 without crashing
      slider.slickRemove(0, false, true);
      expect(slider.slideCount).toBe(0);

      // Add slide back at index 0 on an empty slider
      slider.slickAdd('<div class="slide">Reborn</div>', 0);
      expect(slider.slideCount).toBe(1);
      expect(slider.$slides[0].textContent).toBe('Reborn');
    });

    it('preserves full original slide cache across consecutive slickFilter calls', () => {
      const el = createSliderMarkup(6, 'filter-test');
      const slider = Slicker.init(el, { slidesToShow: 1 });

      slider.slickFilter((_, slide) => Number(slide.dataset.num) % 2 === 0);
      expect(slider.slideCount).toBe(3);

      // Second consecutive filter filters from the original 6 slides (not just the 3 even ones)
      slider.slickFilter((_, slide) => Number(slide.dataset.num) % 2 === 1);
      expect(slider.slideCount).toBe(3);
      expect(slider.$slides.map(s => s.dataset.num)).toEqual(['1', '3', '5']);

      slider.slickUnfilter();
      expect(slider.slideCount).toBe(6);
    });
  });

  describe('slickSetOption & Lifecycle Cleanup', () => {
    it('supports object syntax with refresh as the 2nd argument', () => {
      const el = createSliderMarkup(5, 'set-opt');
      const slider = Slicker.init(el, { dots: false, arrows: true });

      expect(slider.$dots).toBeNull();
      expect(el.querySelector('.slick-prev')).not.toBeNull();

      slider.slickSetOption({ dots: true, arrows: false }, true);

      expect(slider.$dots).not.toBeNull();
      expect(el.querySelector('.slick-dots')).not.toBeNull();
      expect(el.querySelector('.slick-prev')).toBeNull();
      expect(slider.originalSettings.dots).toBe(true);
      expect(slider.originalSettings.arrows).toBe(false);
    });

    it('cleans up classes, ARIA, timers, and preserves other sliders visibility listeners on destroy', () => {
      const el1 = createSliderMarkup(4, 'clean1');
      const el2 = createSliderMarkup(4, 'clean2');

      const s1 = Slicker.init(el1, { dots: true, vertical: true, autoplay: true });
      const s2 = Slicker.init(el2, { autoplay: true });

      s1.unslick();
      // Double unslick is safe
      expect(() => s1.unslick()).not.toThrow();

      expect(el1.classList.contains('slick-initialized')).toBe(false);
      expect(el1.classList.contains('slick-vertical')).toBe(false);
      expect(el1.classList.contains('slick-dotted')).toBe(false);
      expect((el1 as any).slicker).toBeUndefined();

      // Slider 2 still responds to document visibilitychange
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
      expect(s2.interrupted).toBe(true);
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    });
  });

  describe('Autoplay', () => {
    it('does not leak setInterval timers when autoplay is false', () => {
      const el = createSliderMarkup(4, 'no-auto');
      const slider = Slicker.init(el, { autoplay: false });

      expect(slider.autoPlayTimer).toBeNull();

      // Hovering / leaving / focus / reinit must NOT create an interval
      slider.$list!.dispatchEvent(new MouseEvent('mouseenter'));
      slider.$list!.dispatchEvent(new MouseEvent('mouseleave'));
      slider.reinit();

      expect(slider.autoPlayTimer).toBeNull();
    });

    it('reverses direction properly in non-infinite mode with slidesToShow > 1', () => {
      const el = createSliderMarkup(5, 'auto-bounce');
      const slider = Slicker.init(el, {
        infinite: false,
        slidesToShow: 3,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 1000,
        speed: 10
      });

      // Slides 0..2 visible -> maxSlide = 5 - 3 = 2
      expect(slider.slickCurrentSlide()).toBe(0);

      vi.advanceTimersByTime(1000);
      vi.advanceTimersByTime(10);
      expect(slider.slickCurrentSlide()).toBe(1);

      vi.advanceTimersByTime(1000);
      vi.advanceTimersByTime(10);
      expect(slider.slickCurrentSlide()).toBe(2);

      // Should bounce back to 1, NOT get stuck at 2!
      vi.advanceTimersByTime(1000);
      vi.advanceTimersByTime(10);
      expect(slider.slickCurrentSlide()).toBe(1);

      vi.advanceTimersByTime(1000);
      vi.advanceTimersByTime(10);
      expect(slider.slickCurrentSlide()).toBe(0);

      slider.slickPause();
      expect(slider.paused).toBe(true);
      expect(slider.autoPlayTimer).toBeNull();

      slider.slickPlay();
      expect(slider.paused).toBe(false);
      expect(slider.autoPlayTimer).not.toBeNull();
    });
  });

  describe('Accessibility & Keyboard', () => {
    it('sets valid ARIA attributes, aria-describedby on initial load, and correct active dot for slidesToScroll > 1', () => {
      const el = createSliderMarkup(6, 'ada');
      const slider = Slicker.init(el, {
        dots: true,
        slidesToShow: 2,
        slidesToScroll: 2,
        initialSlide: 2
      });

      const dotButtons = Array.from(slider.$dots!.querySelectorAll('button'));
      expect(dotButtons).toHaveLength(3);

      // Never uses invalid aria-selected="null"
      expect(dotButtons[0].getAttribute('aria-selected')).toBe('false');
      expect(dotButtons[1].getAttribute('aria-selected')).toBe('true');
      expect(dotButtons[2].getAttribute('aria-selected')).toBe('false');

      // aria-describedby must match the dot control button ID on initial load
      const firstControlId = dotButtons[0].id;
      expect(firstControlId).toBeTruthy();
      expect(slider.$slides[0].getAttribute('aria-describedby')).toBe(firstControlId);
    });

    it('navigates on ArrowLeft/ArrowRight and ignores form inputs', () => {
      const el = createSliderMarkup(4, 'kbd');
      const input = document.createElement('input');
      el.firstElementChild!.appendChild(input);

      const slider = Slicker.init(el, { speed: 50 });

      slider.$list!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      vi.advanceTimersByTime(50);
      expect(slider.slickCurrentSlide()).toBe(1);

      slider.$list!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      vi.advanceTimersByTime(50);
      expect(slider.slickCurrentSlide()).toBe(0);

      // Inside <input>, arrow keys must not slide
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      vi.advanceTimersByTime(50);
      expect(slider.slickCurrentSlide()).toBe(0);
    });
  });

  describe('Touch & Mouse Dragging', () => {
    it('drags horizontally, ignores right-click, and ignores plain mouseleave when not dragging', () => {
      const el = createSliderMarkup(4, 'drag');
      const slider = Slicker.init(el, { speed: 50 });
      mockElementBox(slider.$list!, 500, 200);
      slider.setPosition();

      // Right-click must not enter dragging mode
      slider.$list!.dispatchEvent(new MouseEvent('mousedown', { button: 2, clientX: 300, clientY: 100 }));
      expect(slider.dragging).toBe(false);

      // Plain mouseleave without drag does not trigger slideHandler
      const spy = vi.spyOn(slider, 'slideHandler');
      slider.$list!.dispatchEvent(new MouseEvent('mouseleave'));
      expect(spy).not.toHaveBeenCalled();

      // Left-click drag left > minSwipe (500/5 = 100) advances to slide 1
      slider.$list!.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: 350, clientY: 100 }));
      expect(slider.dragging).toBe(true);
      expect(slider.$list!.classList.contains('dragging')).toBe(true);

      slider.$list!.dispatchEvent(new MouseEvent('mousemove', { clientX: 200, clientY: 100 }));
      slider.$list!.dispatchEvent(new MouseEvent('mouseup', { clientX: 200, clientY: 100 }));
      vi.advanceTimersByTime(50);

      expect(slider.dragging).toBe(false);
      expect(slider.$list!.classList.contains('dragging')).toBe(false);
      expect(slider.slickCurrentSlide()).toBe(1);
    });

    it('supports verticalSwiping with Y-axis movement, edgeFriction, and snap-back', () => {
      const el = createSliderMarkup(4, 'vert-swipe');
      const slider = Slicker.init(el, {
        vertical: true,
        verticalSwiping: true,
        infinite: false,
        edgeFriction: 0.5,
        speed: 50
      });
      mockElementBox(slider.$list!, 400, 200);
      slider.$slides.forEach(s => mockElementBox(s, 400, 200));
      slider.setPosition();

      const onEdge = vi.fn();
      el.addEventListener('edge', onEdge);

      // Drag down at slide 0 (pulling past start edge) -> edgeFriction applied
      slider.$list!.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: 100, clientY: 100 }));
      slider.$list!.dispatchEvent(new MouseEvent('mousemove', { clientX: 100, clientY: 160 }));
      expect(slider.touchObject.edgeHit).toBe(true);
      // With curLeft = 0, raw delta = +60, friction 0.5 -> swipeLeft = +30
      expect(slider.swipeLeft).toBe(30);

      slider.$list!.dispatchEvent(new MouseEvent('mouseup', { clientX: 100, clientY: 160 }));
      vi.advanceTimersByTime(50);
      expect(onEdge).toHaveBeenCalledTimes(1);
      expect(slider.slickCurrentSlide()).toBe(0);

      // Drag UP by 80px (> minSwipe 200/5 = 40px) advances to slide 1
      slider.$list!.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: 100, clientY: 180 }));
      slider.$list!.dispatchEvent(new MouseEvent('mousemove', { clientX: 100, clientY: 100 }));
      expect(slider.swipeLeft).toBe(-80);
      slider.$list!.dispatchEvent(new MouseEvent('mouseup', { clientX: 100, clientY: 100 }));
      vi.advanceTimersByTime(50);
      expect(slider.slickCurrentSlide()).toBe(1);
    });

    it('does not trigger focusOnSelect click right after a drag', () => {
      const el = createSliderMarkup(4, 'fos');
      const slider = Slicker.init(el, { focusOnSelect: true, speed: 50 });
      mockElementBox(slider.$list!, 500, 200);
      slider.setPosition();

      // Drag slightly (> 10px so shouldClick = false, < minSwipe so stays on slide 0)
      slider.$list!.dispatchEvent(new MouseEvent('mousedown', { button: 0, clientX: 200, clientY: 100 }));
      slider.$list!.dispatchEvent(new MouseEvent('mousemove', { clientX: 175, clientY: 100 }));
      slider.$list!.dispatchEvent(new MouseEvent('mouseup', { clientX: 175, clientY: 100 }));
      vi.advanceTimersByTime(50);
      expect(slider.shouldClick).toBe(false);

      // Simulated click on slide 2 immediately after drag should be ignored
      slider.$slides[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(slider.slickCurrentSlide()).toBe(0);

      // Genuine click without drag works
      slider.shouldClick = true;
      slider.$slides[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      vi.advanceTimersByTime(50);
      expect(slider.slickCurrentSlide()).toBe(2);
    });
  });

  describe('Responsive Breakpoints', () => {
    it('applies breakpoints on resize and restores originalSettings without mutation', () => {
      const el = createSliderMarkup(6, 'resp');
      const onBreakpoint = vi.fn();
      el.addEventListener('breakpoint', onBreakpoint);

      const slider = Slicker.init(el, {
        slidesToShow: 4,
        slidesToScroll: 4,
        dots: false,
        responsive: [
          { breakpoint: 800, settings: { slidesToShow: 2, slidesToScroll: 2, dots: true } },
          { breakpoint: 480, settings: { slidesToShow: 1, slidesToScroll: 1, rows: 2 } }
        ]
      });

      // Should not fire breakpoint event on initial load
      expect(onBreakpoint).not.toHaveBeenCalled();
      expect(slider.options.slidesToShow).toBe(4);

      // Resize to 700 -> hits 800 breakpoint
      window.innerWidth = 700;
      window.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(60);

      expect(slider.activeBreakpoint).toBe(800);
      expect(slider.options.slidesToShow).toBe(2);
      expect(slider.$dots).not.toBeNull();
      expect(onBreakpoint).toHaveBeenCalledTimes(1);

      // Resize to 400 -> hits 480 breakpoint with rows: 2 (must NOT wipe slides!)
      window.innerWidth = 400;
      window.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(60);

      expect(slider.activeBreakpoint).toBe(480);
      expect(slider.rowsBuilt).toBe(true);
      expect(slider.slideCount).toBe(3);

      // Resize back to 1200 -> restores originalSettings cleanly
      window.innerWidth = 1200;
      window.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(60);

      expect(slider.activeBreakpoint).toBeNull();
      expect(slider.rowsBuilt).toBe(false);
      expect(slider.slideCount).toBe(6);
      expect(slider.options.slidesToShow).toBe(4);
      expect(slider.options).not.toBe(slider.originalSettings);
    });

    it('handles initial unslick breakpoint without crashing', () => {
      window.innerWidth = 400;
      const el = createSliderMarkup(4, 'resp-unslick');
      const slider = Slicker.init(el, {
        autoplay: true,
        accessibility: true,
        responsive: [{ breakpoint: 600, settings: 'unslick' }]
      });

      expect(slider.unslicked).toBe(true);
      expect(slider.autoPlayTimer).toBeNull();
      expect(el.classList.contains('slick-initialized')).toBe(false);
    });
  });

  describe('Slider Syncing (asNavFor)', () => {
    it('syncs sliders created with new Slicker even across infinite -> non-infinite wrap', () => {
      const mainEl = createSliderMarkup(4, 'sync-main');
      const navEl = createSliderMarkup(4, 'sync-nav');

      const mainSlider = new Slicker(mainEl, {
        slidesToShow: 1,
        fade: true,
        infinite: false,
        speed: 20,
        asNavFor: '.sync-nav'
      });
      const navSlider = new Slicker(navEl, {
        slidesToShow: 3,
        infinite: true,
        centerMode: true,
        speed: 20,
        asNavFor: '.sync-main'
      });

      // Wrapping navSlider backward from 0 -> -1 should sync non-infinite mainSlider to 3
      navSlider.slickPrev();
      vi.advanceTimersByTime(30);

      expect(navSlider.slickCurrentSlide()).toBe(3);
      expect(mainSlider.slickCurrentSlide()).toBe(3);
    });
  });

  describe('Lazy Loading', () => {
    it('loads ondemand images once without duplicate requests and handles fade mode', () => {
      const el = document.createElement('div');
      el.className = 'lazy-test';
      el.innerHTML = `
        <div class="slide"><img data-lazy="https://example.com/1.jpg" alt="1"></div>
        <div class="slide"><img data-lazy="https://example.com/2.jpg" alt="2"></div>
        <div class="slide"><img data-lazy="https://example.com/3.jpg" alt="3"></div>
      `;
      document.body.appendChild(el);

      const createdImages: HTMLImageElement[] = [];
      const origCreateElement = document.createElement.bind(document);
      const createSpy = vi.spyOn(document, 'createElement').mockImplementation((tag: string, opts?: any) => {
        const node = origCreateElement(tag, opts);
        if (tag.toLowerCase() === 'img') {
          createdImages.push(node as HTMLImageElement);
        }
        return node;
      });

      const onLazyLoaded = vi.fn();
      el.addEventListener('lazyLoaded', onLazyLoaded);

      const slider = Slicker.init(el, { fade: true, infinite: true, lazyLoad: 'ondemand' });

      // Calling lazyLoad again while images are in flight must not create duplicate loaders
      const countAfterInit = createdImages.length;
      expect(countAfterInit).toBeGreaterThan(0);
      slider.lazyLoad();
      expect(createdImages.length).toBe(countAfterInit);

      // Simulate image load completion
      createdImages.forEach(img => img.onload?.(new Event('load')));

      const firstImg = slider.$slides[0].querySelector('img')!;
      expect(firstImg.getAttribute('src')).toBe('https://example.com/1.jpg');
      expect(firstImg.hasAttribute('data-lazy')).toBe(false);
      expect(onLazyLoaded).toHaveBeenCalled();

      createSpy.mockRestore();
    });

    it('loads progressive images sequentially and fires allImagesLoaded', () => {
      const el = document.createElement('div');
      el.className = 'lazy-prog';
      el.innerHTML = `
        <div class="slide"><img data-lazy="https://example.com/a.jpg" alt="a"></div>
        <div class="slide"><img data-lazy="https://example.com/b.jpg" alt="b"></div>
      `;
      document.body.appendChild(el);

      const createdImages: HTMLImageElement[] = [];
      const origCreateElement = document.createElement.bind(document);
      const createSpy = vi.spyOn(document, 'createElement').mockImplementation((tag: string, opts?: any) => {
        const node = origCreateElement(tag, opts);
        if (tag.toLowerCase() === 'img') {
          createdImages.push(node as HTMLImageElement);
        }
        return node;
      });

      const onAllLoaded = vi.fn();
      el.addEventListener('allImagesLoaded', onAllLoaded);

      Slicker.init(el, { lazyLoad: 'progressive', infinite: false });
      expect(createdImages).toHaveLength(1);
      createdImages[0].onload?.(new Event('load'));
      expect(createdImages).toHaveLength(2);
      createdImages[1].onload?.(new Event('load'));

      expect(onAllLoaded).toHaveBeenCalledTimes(1);
      createSpy.mockRestore();
    });
  });

  describe('Animations, Adaptive Height, Variable Width, & Mobile-First', () => {
    it('cancels overlapping animation timers when waitForAnimate is false', () => {
      const el = createSliderMarkup(5, 'rapid');
      const afterSlides: number[] = [];
      el.addEventListener('afterChange', (e) => {
        afterSlides.push((e as CustomEvent).detail[1]);
      });

      const slider = Slicker.init(el, { waitForAnimate: false, speed: 300 });
      slider.slickNext(); // -> 1
      vi.advanceTimersByTime(100);
      slider.slickNext(); // -> 2 (cancels timer for 1)
      vi.advanceTimersByTime(100);
      slider.slickNext(); // -> 3 (cancels timer for 2)

      vi.advanceTimersByTime(300);
      expect(slider.slickCurrentSlide()).toBe(3);
      expect(afterSlides).toEqual([3]);
    });

    it('adjusts list height in adaptiveHeight mode', () => {
      const el = createSliderMarkup(3, 'adaptive');
      const slides = Array.from(el.children) as HTMLElement[];
      mockElementBox(slides[0], 600, 120);
      mockElementBox(slides[1], 600, 260);
      mockElementBox(slides[2], 600, 180);

      const slider = Slicker.init(el, { adaptiveHeight: true, speed: 50 });
      expect(slider.$list!.style.height).toBe('120px');

      slider.slickGoTo(1, true);
      expect(slider.$list!.style.height).toBe('260px');

      slider.slickGoTo(2, true);
      expect(slider.$list!.style.height).toBe('180px');
    });

    it('calculates centered variableWidth position without crashing', () => {
      const el = createSliderMarkup(3, 'var-width');
      const slider = Slicker.init(el, { variableWidth: true, centerMode: true, infinite: false });
      mockElementBox(slider.$list!, 600, 150);
      mockElementBox(slider.$slides[0], 200, 150, 0);
      mockElementBox(slider.$slides[1], 300, 150, 200);
      mockElementBox(slider.$slides[2], 150, 150, 500);

      // Center of 600px list for 200px slide at offsetLeft=0 is (600 - 200)/2 = +200
      expect(slider.getLeft(0)).toBe(200);
      // Center of 600px list for 300px slide at offsetLeft=200 is -200 + (600 - 300)/2 = -50
      expect(slider.getLeft(1)).toBe(-50);
    });

    it('handles speed: 0 with useCSS: false and useTransform: false without NaN', () => {
      const el = createSliderMarkup(3, 'no-css');
      const slider = Slicker.init(el, { useCSS: false, useTransform: false, speed: 0, infinite: false });
      mockElementBox(slider.$list!, 500, 200);
      slider.setPosition();

      slider.slickNext();
      expect(slider.slickCurrentSlide()).toBe(1);
      expect(slider.$slideTrack!.style.left).toBe('-500px');
      expect(slider.$slideTrack!.style.left).not.toContain('NaN');
    });

    it('supports mobileFirst responsive breakpoints', () => {
      window.innerWidth = 400;
      const el = createSliderMarkup(6, 'mobile-first');
      const slider = Slicker.init(el, {
        mobileFirst: true,
        slidesToShow: 1,
        responsive: [
          { breakpoint: 600, settings: { slidesToShow: 2 } },
          { breakpoint: 1000, settings: { slidesToShow: 4 } }
        ]
      });

      expect(slider.options.slidesToShow).toBe(1);

      window.innerWidth = 750;
      window.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(60);
      expect(slider.options.slidesToShow).toBe(2);

      window.innerWidth = 1100;
      window.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(60);
      expect(slider.options.slidesToShow).toBe(4);
    });
  });
});
