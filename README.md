# Slicker Carousel

[![npm version](https://img.shields.io/npm/v/@yodasmydad/slicker.svg)](https://www.npmjs.com/package/@yodasmydad/slicker)
[![jsDelivr](https://data.jsdelivr.com/v1/package/npm/@yodasmydad/slicker/badge)](https://www.jsdelivr.com/package/npm/@yodasmydad/slicker)
[![license](https://img.shields.io/npm/l/@yodasmydad/slicker.svg)](#license)

**Version 1.1.0** — Vanilla TypeScript rewrite of Slick Carousel with zero dependencies.

## About This Version

Slicker is a modern vanilla TypeScript rewrite of Ken Wheeler's Slick carousel (credits and links below). It preserves the full Slick feature set and API surface, removes the jQuery requirement, and ships ES module and UMD builds alongside a single unified pure-CSS stylesheet.

- **Zero dependencies** — no jQuery required
- **Modern TypeScript & ES modules** — full type definitions included (`index.d.ts` + `dts/`)
- **Fast native DOM APIs** — smaller footprint and clean lifecycle management
- **Single unified stylesheet** — pure-CSS arrows and pagination dots with zero icon font requests and isolated stacking context
- **Drop-in Slick compatibility** — same options, methods, events, and `data-slick` / `data-slicker` attribute support

---

## Quick Start

### 1. Include CSS (single unified stylesheet)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@yodasmydad/slicker@1.1.0/slicker.css">
```

### 2. Include JavaScript
```html
<script src="https://cdn.jsdelivr.net/npm/@yodasmydad/slicker@1.1.0/slicker.js"></script>
```

### 3. Initialize
```html
<div class="my-slider">
  <div>Slide 1</div>
  <div>Slide 2</div>
  <div>Slide 3</div>
</div>

<script>
  const slider = Slicker.init('.my-slider', {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1
  });
</script>
```

---

## Installation

### CDN (jsDelivr via npm — Recommended)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@yodasmydad/slicker@1.1.0/slicker.css">
<script src="https://cdn.jsdelivr.net/npm/@yodasmydad/slicker@1.1.0/slicker.js"></script>
<script>
  const slider = Slicker.init('.slider', {
    dots: true,
    arrows: true // enabled by default
  });
</script>
```

### CDN (jsDelivr via GitHub Release)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/YodasMyDad/Slicker@v1.1.0/slicker.css">
<script src="https://cdn.jsdelivr.net/gh/YodasMyDad/Slicker@v1.1.0/slicker.js"></script>
```

### npm
```bash
npm install @yodasmydad/slicker
```

### ES Module
```javascript
import Slicker from '@yodasmydad/slicker';
import '@yodasmydad/slicker/slicker.css';

const slider = Slicker.init('.slider', {
  dots: true,
  arrows: true
});
```

### TypeScript
```typescript
import Slicker, { SlickerOptions } from '@yodasmydad/slicker';
import '@yodasmydad/slicker/slicker.css';

const options: Partial<SlickerOptions> = {
  dots: true,
  slidesToShow: 3
};

const slider = Slicker.init('.slider', options);
```

### Data Attribute Initialization
You can configure options directly in HTML with `data-slicker` (or legacy `data-slick`):

```html
<div class="slider" data-slicker='{"slidesToShow": 4, "slidesToScroll": 4, "dots": true}'>
  <div>1</div>
  <div>2</div>
  <div>3</div>
  <div>4</div>
  <div>5</div>
  <div>6</div>
</div>

<script>
  Slicker.init('.slider');
</script>
```

---

## Migration from jQuery Slick

### Before (jQuery Slick)
```javascript
$('.slider').slick({
  dots: true,
  arrows: true
});

$('.slider').slick('slickNext');
$('.slider').on('afterChange', function(event, slick, currentSlide) {
  console.log(currentSlide);
});
```

### After (Slicker)
```javascript
const slider = Slicker.init('.slider', {
  dots: true,
  arrows: true
});

slider.slickNext();
document.querySelector('.slider').addEventListener('afterChange', function(e) {
  console.log(e.detail[1]); // currentSlide
});
```

All original options behave the same; the global name and import paths now use `Slicker` (a legacy `Slick` alias is also exported for compatibility). The original jQuery distribution remains in `slick/` for reference/legacy use.

---

## Settings

All original Slick options are supported by Slicker:

Option | Type | Default | Description
------ | ---- | ------- | -----------
accessibility | boolean | `true` | Enables tabbing and arrow key navigation
adaptiveHeight | boolean | `false` | Adapts slider height to the current slide
appendArrows | `HTMLElement\|string` | slider element | Where navigation arrows are attached
appendDots | `HTMLElement\|string` | slider element | Where navigation dots are attached
arrows | boolean | `true` | Enable Next/Prev arrows
asNavFor | `HTMLElement\|string\|null` | `null` | Enables syncing of multiple sliders
autoplay | boolean | `false` | Enables auto play of slides
autoplaySpeed | number | `3000` | Auto play change interval (ms)
centerMode | boolean | `false` | Enables centered view with partial prev/next slides
centerPadding | string | `'50px'` | Side padding when in center mode (`px` or `%`)
cssEase | string | `'ease'` | CSS3 easing
customPaging | `(slider, i) => HTMLElement\|string` | `<button>` | Custom paging templates (returns element or HTML string)
dots | boolean | `false` | Current slide indicator dots
dotsClass | string | `'slick-dots'` | Class(es) for slide indicator dots container
draggable | boolean | `true` | Enables desktop mouse dragging
easing | string | `'linear'` | Fallback easing for RAF animations
edgeFriction | number | `0.35` | Resistance when swiping edges of non-infinite carousels
fade | boolean | `false` | Enables crossfade transitions
focusOnSelect | boolean | `false` | Enable focus on selected slide (click)
focusOnChange | boolean | `false` | Puts focus on active slide after change
infinite | boolean | `true` | Infinite looping
initialSlide | number | `0` | Slide index to start on
lazyLoad | string | `'ondemand'` | `'ondemand'`, `'progressive'`, or `'anticipated'`
mobileFirst | boolean | `false` | Responsive settings use mobile-first calculation
nextArrow | `string\|HTMLElement\|null` | `<button...>Next</button>` | HTML string, CSS selector, or element for Next arrow
pauseOnDotsHover | boolean | `false` | Pauses autoplay when a dot is hovered
pauseOnFocus | boolean | `true` | Pauses autoplay when slider is focused
pauseOnHover | boolean | `true` | Pauses autoplay on hover
prevArrow | `string\|HTMLElement\|null` | `<button...>Previous</button>` | HTML string, CSS selector, or element for Previous arrow
respondTo | string | `'window'` | `'window'`, `'slider'`, or `'min'`
responsive | `ResponsiveSettings[]\|null` | `null` | Array of breakpoint settings objects (`settings` object or `'unslick'`)
rows | number | `1` | Grid mode — number of rows
rtl | boolean | `false` | Change direction to right-to-left
slide | string | `''` | Slide element selector
slidesPerRow | number | `1` | Slides per row in grid mode
slidesToScroll | number | `1` | Number of slides to scroll at a time
slidesToShow | number | `1` | Number of slides to show at a time
speed | number | `500` | Transition speed (ms)
swipe | boolean | `true` | Enables touch swipe
swipeToSlide | boolean | `false` | Swipe to slide irrespective of `slidesToScroll`
touchMove | boolean | `true` | Enables slide moving with touch
touchThreshold | number | `5` | Swipe distance threshold
useCSS | boolean | `true` | Enable/Disable CSS transitions
useTransform | boolean | `true` | Enable/Disable CSS transforms
variableWidth | boolean | `false` | Disables automatic slide width calculation
vertical | boolean | `false` | Vertical slide direction
verticalSwiping | boolean | `false` | Changes swipe direction to vertical
waitForAnimate | boolean | `true` | Ignores requests to advance slide while animating
zIndex | number | `1000` | Set the `z-index` values for fade slides

---

## Events

Events are dispatched as native `CustomEvent`s:

```javascript
const sliderElement = document.querySelector('.slider');

sliderElement.addEventListener('afterChange', function(e) {
  const [slick, currentSlide] = e.detail;
  console.log('Changed to slide:', currentSlide);
});
```

Event | `e.detail` | Description
----- | ---------- | -----------
`afterChange` | `[slick, currentSlide]` | After slide change
`beforeChange` | `[slick, currentSlide, nextSlide]` | Before slide change
`breakpoint` | `[slick, breakpoint]` | After a responsive breakpoint is hit
`destroy` | `[slick]` | When slider is destroyed
`unslick` | `[slick, fromBreakpoint]` | When `unslick()` is called
`edge` | `[slick, direction]` | Overscrolled in non-infinite mode
`init` | `[slick]` | When Slicker initializes
`reInit` | `[slick]` | Every time Slicker re-initializes
`setPosition` | `[slick]` | Every time Slicker recalculates position
`swipe` | `[slick, direction]` | After swipe/drag
`lazyLoaded` | `[slick, image, imageSource]` | After an image loads lazily
`lazyLoadError` | `[slick, image, imageSource]` | After an image fails to load
`allImagesLoaded` | `[slick]` | After progressive lazy loading completes all images

---

## Methods

Methods are called directly on the Slicker instance:

```javascript
const slider = Slicker.init('.slider', { dots: true });

// Navigate
slider.slickNext();
slider.slickPrev();
slider.slickGoTo(2);
slider.slickGoTo(3, true); // skip animation

// Control
slider.slickPause();
slider.slickPlay();

// Modify
slider.slickAdd('<div>New Slide</div>');
slider.slickRemove(0);
slider.slickFilter('.filter-class');
slider.slickUnfilter();

// Query
const current = slider.slickCurrentSlide();
const speed = slider.slickGetOption('speed');

// Update
slider.slickSetOption('speed', 1000, true);
slider.slickSetOption({
  dots: false,
  arrows: true
}, true);

// Destroy
slider.unslick();
```

Method | Arguments | Description
------ | --------- | -----------
`slickNext` / `next` | — | Go to next slide
`slickPrev` / `prev` | — | Go to previous slide
`slickPause` / `pause` | — | Pause autoplay
`slickPlay` / `play` | — | Start autoplay
`slickGoTo` / `goTo` | `index, dontAnimate` | Go to slide by index
`slickCurrentSlide` / `getCurrent` | — | Returns current slide index
`slickAdd` / `addSlide` | `markup, index, addBefore` | Add a slide
`slickRemove` / `removeSlide` | `index, removeBefore, removeAll` | Remove slide(s)
`slickFilter` / `filterSlides` | `selectorOrFn` | Filter slides by CSS selector or predicate function
`slickUnfilter` / `unfilterSlides` | — | Remove active filter and restore all slides
`slickGetOption` / `getOption` | `option` | Get an option value
`slickSetOption` / `setOption` | `option, value, refresh` or `optionsObj, refresh` | Update option(s) and optionally refresh
`getSlick` | — | Get the Slicker instance
`unslick` / `destroy` | — | Destroy Slicker and restore original DOM

---

## Responsive Example

```javascript
Slicker.init('.slider', {
  slidesToShow: 4,
  slidesToScroll: 1,
  responsive: [
    {
      breakpoint: 1024,
      settings: {
        slidesToShow: 3,
        slidesToScroll: 1
      }
    },
    {
      breakpoint: 600,
      settings: {
        slidesToShow: 2,
        slidesToScroll: 1
      }
    },
    {
      breakpoint: 480,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1
      }
    }
  ]
});
```

---

## What's New in 1.1.0

- **HTML data attribute initialization**: Fixed `data-slick` and `data-slicker` JSON attribute parsing.
- **Instance state isolation**: Prevented mutable state (`touchObject`, `$slides`) from being shared across multiple sliders on the same page.
- **Options & lifecycle fixes**: Fixed `slickSetOption({ ... }, true)` object refresh, consecutive `slickFilter()` caching, empty slider (0 slides) handling, multi-row grid cleanup with nested `<div>`s, and per-instance `visibilitychange` cleanup.
- **Touch, drag & vertical swiping**: Fixed `verticalSwiping`, `edgeFriction`, right-click drag prevention, `focusOnSelect` after drag, and passive/cancelable touch listener handling.
- **Accessibility & UX**: Fixed WCAG-compliant `aria-selected` (`"true"`/`"false"`), immediate `aria-describedby` wiring, `pauseOnDotsHover`, pure-CSS pagination dots (zero font requests), `:focus-visible` outlines, and `isolation: isolate` stacking context so arrows never overlap sticky headers.
- **Packaging & testing**: Packaged complete TypeScript declarations (`dts/`), added modern `package.json` `exports`, upgraded build tooling (`vite` 8, `typescript` 7, `sass`, `terser`), and added a 36-test Vitest suite.

---

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

---

## Build From Source

```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Type-check
npm run typecheck

# Run automated test suite
npm test

# Build for production
npm run build

# Output files:
# - slicker.js (UMD, minified)
# - slicker.esm.js (ES Module)
# - slicker.css (styles)
# - index.d.ts + dts/ (TypeScript definitions)
```

---

## Project Structure

```
slicker.js       # UMD build (minified)
slicker.esm.js   # ES Module build
slicker.css      # Unified stylesheet
index.d.ts       # TypeScript definitions entry point
dts/             # Generated TypeScript declaration modules
src/             # TypeScript source (includes slicker.scss)
tests/           # Vitest unit & integration test suite
slick/           # Original jQuery Slick distribution for reference/legacy
index.html       # Examples and demos
```

---

## Credits

### Original Slick Carousel
**Created by**: [Ken Wheeler](https://github.com/kenwheeler)  
**Original Repository**: https://github.com/kenwheeler/slick  
**License**: MIT

Ken's original Slick carousel revolutionized web carousels with its feature-rich, accessible approach. The Slicker rewrite preserves his vision while modernizing the codebase. The untouched original files remain in `slick/` for reference and legacy use.

---

## License

MIT License

Copyright (c) 2017 Ken Wheeler  
Copyright (c) 2025-2026 Lee Messenger

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
