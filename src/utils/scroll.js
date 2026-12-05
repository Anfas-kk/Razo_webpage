import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLockCount = 0;
let savedOverflow = '';
let savedPaddingRight = '';
let activeScrollTween = null;

// Unified smooth-wheel engine state (desktop mouse-wheel & touchpad damping)
let engineRefCount = 0;
let currentY = 0;
let targetY = 0;
let lastWrittenY = 0;
let isGliding = false;
let isInternalWrite = false;
let currentDamping = 5.4;
let lastTickMs = 0;
let detachEngineListeners = null;

function applyWindowScroll(y) {
  isInternalWrite = true;
  window.scrollTo(0, y);
  lastWrittenY = window.scrollY;
  isInternalWrite = false;
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Syncs the smooth-wheel engine with the actual window scroll position
 * (used after programmatic jumps, popstate restoration, or view switches).
 */
export function syncSmoothScroll(y = typeof window !== 'undefined' ? window.scrollY : 0) {
  currentY = y;
  targetY = y;
  lastWrittenY = y;
  isGliding = false;
}

/**
 * Cancels any active programmatic scroll tween (e.g., if user starts manual wheel/touch).
 */
export function cancelSmoothScroll() {
  if (activeScrollTween) {
    activeScrollTween.kill();
    activeScrollTween = null;
  }
}

/**
 * Smoothly scrolls window to targetY using cinematic acceleration and deceleration,
 * or jumps immediately when prefers-reduced-motion is enabled.
 */
export function smoothScrollToY(targetDestY, { duration = 1.2, ease = 'power2.inOut', onComplete } = {}) {
  if (typeof window === 'undefined') return;

  cancelSmoothScroll();

  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedY = Math.max(0, Math.min(Math.round(targetDestY), maxY));

  if (prefersReducedMotion() || Math.abs(window.scrollY - clampedY) < 2) {
    window.scrollTo(0, clampedY);
    syncSmoothScroll(window.scrollY);
    ScrollTrigger.update();
    onComplete?.();
    return;
  }

  // Stop any residual wheel glide cleanly before starting controlled tween
  isGliding = false;

  const state = { y: window.scrollY };
  const stopOnUserInput = () => {
    cancelSmoothScroll();
    syncSmoothScroll(window.scrollY);
  };

  window.addEventListener('wheel', stopOnUserInput, { passive: true, once: true });
  window.addEventListener('touchstart', stopOnUserInput, { passive: true, once: true });

  activeScrollTween = gsap.to(state, {
    y: clampedY,
    duration,
    ease,
    onUpdate: () => {
      applyWindowScroll(state.y);
      syncSmoothScroll(window.scrollY);
      ScrollTrigger.update();
    },
    onComplete: () => {
      activeScrollTween = null;
      syncSmoothScroll(window.scrollY);
      ScrollTrigger.update();
      window.removeEventListener('wheel', stopOnUserInput);
      window.removeEventListener('touchstart', stopOnUserInput);
      onComplete?.();
    },
    onInterrupt: () => {
      activeScrollTween = null;
      syncSmoothScroll(window.scrollY);
      window.removeEventListener('wheel', stopOnUserInput);
      window.removeEventListener('touchstart', stopOnUserInput);
    }
  });
}

/**
 * Smoothly scrolls to a DOM element by ID with sticky header offset.
 */
export function scrollToElementById(id, { offset = 76, duration = 1.25, ease = 'power2.inOut' } = {}) {
  if (typeof document === 'undefined') return false;
  const el = document.getElementById(id);
  if (!el) return false;

  const rect = el.getBoundingClientRect();
  const targetDestY = Math.max(0, rect.top + window.scrollY - offset);
  smoothScrollToY(targetDestY, { duration, ease });
  return true;
}

/**
 * Checks if a wheel target resides inside an independently scrollable vertical container
 * (e.g., modal, drawer) that can still scroll in the given deltaY direction.
 */
function hasScrollableAncestor(target, deltaY) {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') && node.scrollHeight > node.clientHeight + 1) {
      const atTop = node.scrollTop <= 0;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

function startSmoothScrollEngine() {
  if (typeof window === 'undefined' || detachEngineListeners) return;

  syncSmoothScroll(window.scrollY);
  lastTickMs = performance.now();

  const onWheel = (e) => {
    if (prefersReducedMotion()) return;
    if (activeLockCount > 0 || document.body.style.overflow === 'hidden') return;
    // Allow pinch-to-zoom, Shift+Wheel horizontal scroll, or horizontal touchpad pans
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 32;
    else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

    if (Math.abs(delta) < 0.1) return;
    if (hasScrollableAncestor(e.target, delta)) return;

    // Cancel any programmatic click-scroll tween so manual input always wins immediately
    if (activeScrollTween) {
      cancelSmoothScroll();
      syncSmoothScroll(window.scrollY);
    }

    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    // If user changed scroll direction mid-glide, trim opposing tail so input never feels fought
    if (isGliding && Math.sign(delta) !== Math.sign(targetY - currentY)) {
      targetY = currentY;
    }

    // Resync if native scroll changed (e.g. scrollbar drag prior to wheel)
    if (!isGliding) {
      currentY = window.scrollY;
      targetY = window.scrollY;
      lastWrittenY = window.scrollY;
      lastTickMs = performance.now();
    }

    // Calibrate feel between discrete mouse wheel notches and precision touchpad micro-deltas
    const isDiscreteWheel = e.deltaMode === 1 || (Math.abs(delta) >= 48 && Number.isInteger(delta));
    const gain = isDiscreteWheel ? 0.85 : 0.92;
    currentDamping = isDiscreteWheel ? 5.2 : 6.8;

    const nextTarget = Math.max(0, Math.min(maxY, targetY + delta * gain));

    // Only intercept wheel if we actually have room to scroll smoothly
    if (Math.abs(nextTarget - currentY) < 0.25 && ((delta < 0 && currentY <= 0) || (delta > 0 && currentY >= maxY - 0.5))) {
      return;
    }

    e.preventDefault();
    targetY = nextTarget;
    isGliding = true;
  };

  const onTouchStart = () => {
    // Yield immediately to native touch momentum on mobile/tablet
    if (isGliding) {
      syncSmoothScroll(window.scrollY);
    }
  };

  const onNativeScroll = () => {
    if (isInternalWrite) return;
    // If scrollbar was dragged or keyboard jumped while gliding, yield immediately
    if (isGliding && Math.abs(window.scrollY - lastWrittenY) > 4) {
      syncSmoothScroll(window.scrollY);
    }
  };

  const onTick = () => {
    if (activeScrollTween) return;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTickMs) / 1000));
    lastTickMs = now;

    if (!isGliding) return;

    if (prefersReducedMotion()) {
      applyWindowScroll(targetY);
      syncSmoothScroll(window.scrollY);
      ScrollTrigger.update();
      return;
    }

    const alpha = 1 - Math.exp(-currentDamping * dt);
    currentY += (targetY - currentY) * alpha;

    if (Math.abs(targetY - currentY) < 0.35) {
      currentY = targetY;
      isGliding = false;
    }

    applyWindowScroll(currentY);
    ScrollTrigger.update();
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('scroll', onNativeScroll, { passive: true });
  gsap.ticker.add(onTick);

  detachEngineListeners = () => {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('scroll', onNativeScroll);
    gsap.ticker.remove(onTick);
    detachEngineListeners = null;
  };
}

/**
 * Mounts the unified GSAP-synced smooth wheel engine once at the app root.
 */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    engineRefCount++;
    if (engineRefCount === 1) {
      startSmoothScrollEngine();
    }
    return () => {
      engineRefCount = Math.max(0, engineRefCount - 1);
      if (engineRefCount === 0 && detachEngineListeners) {
        detachEngineListeners();
      }
    };
  }, [enabled]);
}

/**
 * Reference-counted body scroll lock with scrollbar compensation to prevent layout shift.
 */
export function useScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked || typeof document === 'undefined') return;

    if (activeLockCount === 0) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      savedOverflow = document.body.style.overflow;
      savedPaddingRight = document.body.style.paddingRight;

      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }
    activeLockCount++;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        document.body.style.overflow = savedOverflow;
        document.body.style.paddingRight = savedPaddingRight;
      }
    };
  }, [isLocked]);
}

/**
 * Observes a container element once using IntersectionObserver and adds `is-revealed`
 * to both the root (if it has `.reveal-fade-up` / `.reveal-stagger`) and any descendant reveal elements.
 */
export function useRevealOnScroll(containerRef, { threshold = 0.06, rootMargin = '0px 0px -20px 0px' } = {}) {
  useEffect(() => {
    const root = containerRef?.current;
    if (!root) return;

    const targets = [];
    if (root.classList.contains('reveal-fade-up') || root.classList.contains('reveal-stagger')) {
      targets.push(root);
    }
    root.querySelectorAll('.reveal-fade-up, .reveal-stagger').forEach((el) => {
      targets.push(el);
    });

    if (targets.length === 0) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [containerRef, threshold, rootMargin]);
}
