import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import { prefersReducedMotion, smoothScrollToY, scrollToElementById } from '../utils/scroll';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 160;
const INITIAL_READY_FRAMES = 6;
const CHAPTER_TARGETS = [0.00, 0.26, 0.50, 0.72, 0.90];

const smoothstep = (val) => {
  const clamped = Math.max(0, Math.min(1, val));
  return clamped * clamped * (3 - 2 * clamped);
};

export default function CinematicMasterExperience({
  onExploreCollection,
  onOpenConsultation,
  onSelectProduct,
  isActive = true
}) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const exitVeilRef = useRef(null);
  const indicatorRef = useRef(null);
  const imagesRef = useRef([]);
  const chapterRefs = useRef([]);
  const vignetteCacheRef = useRef({ width: 0, height: 0, top: null, bottom: null, left: null, right: null });
  const canvasMetricsRef = useRef({ width: 0, height: 0, dpr: 1 });
  const scrollTriggerRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const visualProgressRef = useRef(0);
  const lastRenderedProgressRef = useRef(-1);
  const animRafRef = useRef(null);
  const lastTickTimeRef = useRef(0);
  const currentFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const isActiveRef = useRef(isActive);
  const loadedFolderRef = useRef(null);
  const cleanupLoaderRef = useRef(null);

  // Loading state only (scroll updates manipulate canvas & DOM directly without 60fps React re-renders)
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [loadPercentage, setLoadPercentage] = useState(0);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  const measureCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return canvasMetricsRef.current;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = rect.width;
    const height = rect.height;

    if (width > 0 && height > 0) {
      const targetWidth = Math.round(width * dpr);
      const targetHeight = Math.round(height * dpr);
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
      canvasMetricsRef.current = { width, height, dpr };
    }
    return canvasMetricsRef.current;
  }, []);

  const resolveReadyImage = useCallback((frameIndex) => {
    const imgs = imagesRef.current;
    const direct = imgs[frameIndex];
    if (direct && direct.complete && direct.naturalWidth > 0) return direct;

    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const prev = imgs[frameIndex - offset];
      if (prev && prev.complete && prev.naturalWidth > 0) return prev;
      const next = imgs[frameIndex + offset];
      if (next && next.complete && next.naturalWidth > 0) return next;
    }
    return null;
  }, []);

  // High-DPI responsive canvas rendering (single crisp frame at a time; zero ghost blending)
  const drawFrameOnCanvas = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const clampedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIndex)));
    const img = resolveReadyImage(clampedIndex);
    if (!img) return;

    let metrics = canvasMetricsRef.current;
    if (metrics.width <= 0 || metrics.height <= 0) {
      metrics = measureCanvas();
      if (metrics.width <= 0 || metrics.height <= 0) return;
    }

    const { width: cWidth, height: cHeight, dpr } = metrics;
    const isMobile = cWidth < 768;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Deep royal purple background base
    ctx.fillStyle = '#120719';
    ctx.fillRect(0, 0, cWidth, cHeight);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cWidth / cHeight;
    let drawWidth, drawHeight;

    if (isMobile) {
      // Portrait mobile frames (1080x2160) fill edge-to-edge cleanly
      if (canvasRatio > imgRatio) {
        drawWidth = cWidth;
        drawHeight = cWidth / imgRatio;
      } else {
        drawHeight = cHeight;
        drawWidth = cHeight * imgRatio;
      }
    } else {
      // Desktop/tablet: fit full 16:9 frame inside viewport height so top workers & bottom ring never crop
      if (canvasRatio > imgRatio) {
        drawHeight = cHeight * 0.94;
        drawWidth = drawHeight * imgRatio;
      } else {
        drawWidth = cWidth * 0.96;
        drawHeight = drawWidth / imgRatio;
      }
    }

    const offsetX = (cWidth - drawWidth) * 0.5;
    const offsetY = (cHeight - drawHeight) * 0.5;

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    lastDrawnFrameRef.current = clampedIndex;

    // Seamless edge vignettes anchored to the drawn frame bounds so wide desktop viewports blend cleanly
    const imgLeft = Math.max(0, offsetX);
    const imgRight = Math.min(cWidth, offsetX + drawWidth);
    const imgTop = Math.max(0, offsetY);
    const imgBot = Math.min(cHeight, offsetY + drawHeight);
    const topH = isMobile ? 130 : 120;
    const botH = isMobile ? 170 : 140;
    const sideW = isMobile ? 16 : Math.min(260, drawWidth * 0.22);

    const cache = vignetteCacheRef.current;
    const boundsChanged =
      cache.width !== cWidth ||
      cache.height !== cHeight ||
      cache.isMobile !== isMobile ||
      Math.abs((cache.imgLeft ?? -1) - imgLeft) > 1 ||
      Math.abs((cache.imgTop ?? -1) - imgTop) > 1 ||
      !cache.top;

    if (boundsChanged) {
      const gradTop = ctx.createLinearGradient(0, imgTop, 0, imgTop + topH);
      gradTop.addColorStop(0, isMobile ? 'rgba(18, 7, 25, 0.72)' : 'rgba(18, 7, 25, 0.95)');
      gradTop.addColorStop(0.55, isMobile ? 'rgba(18, 7, 25, 0.25)' : 'rgba(18, 7, 25, 0.35)');
      gradTop.addColorStop(1, 'rgba(18, 7, 25, 0)');

      const gradBottom = ctx.createLinearGradient(0, imgBot - botH, 0, imgBot);
      gradBottom.addColorStop(0, 'rgba(13, 3, 21, 0)');
      gradBottom.addColorStop(0.5, isMobile ? 'rgba(13, 3, 21, 0.35)' : 'rgba(18, 7, 25, 0.4)');
      gradBottom.addColorStop(1, isMobile ? 'rgba(13, 3, 21, 0.92)' : 'rgba(18, 7, 25, 0.95)');

      const gradLeft = ctx.createLinearGradient(imgLeft, 0, imgLeft + sideW, 0);
      gradLeft.addColorStop(0, isMobile ? 'rgba(10, 2, 16, 0.20)' : 'rgba(18, 7, 25, 1)');
      gradLeft.addColorStop(0.45, isMobile ? 'rgba(10, 2, 16, 0.05)' : 'rgba(18, 7, 25, 0.55)');
      gradLeft.addColorStop(1, 'rgba(18, 7, 25, 0)');

      const gradRight = ctx.createLinearGradient(imgRight - sideW, 0, imgRight, 0);
      gradRight.addColorStop(0, 'rgba(18, 7, 25, 0)');
      gradRight.addColorStop(0.55, isMobile ? 'rgba(10, 2, 16, 0.05)' : 'rgba(18, 7, 25, 0.55)');
      gradRight.addColorStop(1, isMobile ? 'rgba(10, 2, 16, 0.20)' : 'rgba(18, 7, 25, 1)');

      cache.width = cWidth;
      cache.height = cHeight;
      cache.isMobile = isMobile;
      cache.imgLeft = imgLeft;
      cache.imgRight = imgRight;
      cache.imgTop = imgTop;
      cache.imgBot = imgBot;
      cache.topH = topH;
      cache.botH = botH;
      cache.sideW = sideW;
      cache.top = gradTop;
      cache.bottom = gradBottom;
      cache.left = gradLeft;
      cache.right = gradRight;
    }

    ctx.fillStyle = cache.top;
    ctx.fillRect(0, cache.imgTop, cWidth, cache.topH);

    ctx.fillStyle = cache.bottom;
    ctx.fillRect(0, cache.imgBot - cache.botH, cWidth, cache.botH);

    ctx.fillStyle = cache.left;
    ctx.fillRect(cache.imgLeft, 0, cache.sideW, cHeight);

    ctx.fillStyle = cache.right;
    ctx.fillRect(cache.imgRight - cache.sideW, 0, cache.sideW, cHeight);

    ctx.restore();
  }, [measureCanvas, resolveReadyImage]);

  // Preload the 160 enhanced frames in prioritized batches with decode() pre-warming
  const loadFramesForViewport = useCallback((isMobile) => {
    const folder = isMobile ? '/assets/master_film_frames_mobile' : '/assets/master_film_frames';
    if (loadedFolderRef.current === folder) return;

    if (cleanupLoaderRef.current) {
      cleanupLoaderRef.current();
      cleanupLoaderRef.current = null;
    }

    loadedFolderRef.current = folder;
    setInitialLoaded(false);
    setLoadPercentage(0);

    let cancelled = false;
    let loadedCount = 0;
    let markedInitial = false;
    const imgs = new Array(TOTAL_FRAMES);
    imagesRef.current = imgs;

    // Prioritize opening frames first, then chapter keyframes every 10 frames, then remaining frames
    const queue = [];
    const seen = new Set();
    const enqueue = (idx) => {
      if (!seen.has(idx)) {
        seen.add(idx);
        queue.push(idx);
      }
    };
    for (let i = 0; i < INITIAL_READY_FRAMES; i++) enqueue(i);
    for (let i = 10; i < TOTAL_FRAMES; i += 10) enqueue(i);
    for (let i = 0; i < TOTAL_FRAMES; i++) enqueue(i);

    let cursor = 0;
    const CONCURRENCY = 6;

    const loadNext = () => {
      if (cancelled || cursor >= queue.length) return;
      const idx = queue[cursor++];
      const img = new Image();
      const numStr = String(idx).padStart(3, '0');
      img.decoding = 'async';
      if (idx < INITIAL_READY_FRAMES) img.fetchPriority = 'high';

      const finishFrame = () => {
        if (cancelled) return;
        loadedCount++;

        if (!markedInitial) {
          const pct = Math.min(100, Math.round((loadedCount / INITIAL_READY_FRAMES) * 100));
          setLoadPercentage(pct);

          const frame0Ready = imgs[0]?.complete && imgs[0]?.naturalWidth > 0;
          if (loadedCount >= INITIAL_READY_FRAMES && (frame0Ready || loadedCount >= INITIAL_READY_FRAMES + 2)) {
            markedInitial = true;
            setInitialLoaded(true);
            drawFrameOnCanvas(currentFrameRef.current);
          }
        } else if (idx === currentFrameRef.current) {
          drawFrameOnCanvas(idx);
        }

        if (idx === 0) {
          drawFrameOnCanvas(currentFrameRef.current);
        }
        loadNext();
      };

      const handleLoad = () => {
        if (cancelled) return;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(finishFrame);
        } else {
          finishFrame();
        }
      };

      img.onload = handleLoad;
      img.onerror = finishFrame;
      imgs[idx] = img;
      img.src = assetUrl(`${folder}/frame_${numStr}.webp`);
    };

    for (let w = 0; w < CONCURRENCY; w++) {
      loadNext();
    }

    cleanupLoaderRef.current = () => {
      cancelled = true;
      if (loadedFolderRef.current === folder) {
        loadedFolderRef.current = null;
      }
      imgs.forEach((img) => {
        if (img) {
          img.onload = null;
          img.onerror = null;
        }
      });
    };
  }, [drawFrameOnCanvas]);

  useEffect(() => {
    measureCanvas();
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    loadFramesForViewport(isMobile);
    return () => {
      if (cleanupLoaderRef.current) {
        cleanupLoaderRef.current();
        cleanupLoaderRef.current = null;
      }
    };
  }, [loadFramesForViewport, measureCanvas]);

  // Draw initial frame as soon as ready
  useEffect(() => {
    if (imagesRef.current[0]) {
      measureCanvas();
      drawFrameOnCanvas(currentFrameRef.current);
    }
  }, [drawFrameOnCanvas, initialLoaded, measureCanvas]);

  // Window resize handler (caches canvas rect once per resize; zero per-frame layout reads)
  useEffect(() => {
    let rafId = null;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const isMobile = window.innerWidth < 768;
        measureCanvas();
        loadFramesForViewport(isMobile);
        drawFrameOnCanvas(currentFrameRef.current);
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [drawFrameOnCanvas, loadFramesForViewport, measureCanvas]);

  // Chapter definitions with overlapping cinematic cross-dissolves (no dead gaps between scenes)
  const chapters = useMemo(() => [
    {
      id: "01",
      sectionId: "razo-chapter-brilliance",
      chapterClass: "chapter-brilliance",
      positionClasses: "hero-text-left hero-text-top",
      number: "RAZO DIAMONDS",
      eyebrow: "RAZO DIAMONDS",
      enterRange: [0.00, 0.00],
      exitRange: [0.09, 0.21],
      title: "A TIMELESS KIND\nOF BRILLIANCE.",
      subtitle: "Some moments deserve to shine forever.",
      topRight: {
        label: "SOLITAIRE",
        desc: "A classic, reimagined."
      },
      bottomLeft: {
        title: "DIAMOND",
        subtitle: "The Centerpiece",
        desc: "A brilliant play of light, precision and clarity."
      },
      bottomRight: {
        title: "PRECIOUS METAL",
        subtitle: "The Setting",
        desc: "A refined setting crafted to complement the diamond."
      },
      ctaText: "EXPLORE THE COLLECTION",
      positionClass: "top-24 sm:top-28 lg:top-32 left-6 sm:left-12 lg:left-20 text-left"
    },
    {
      id: "02",
      sectionId: "razo-chapter-design",
      chapterClass: "chapter-design",
      positionClasses: "hero-text-left hero-text-top",
      number: "RAZO ATELIER",
      eyebrow: "RAZO ATELIER",
      enterRange: [0.15, 0.26],
      exitRange: [0.33, 0.44],
      title: "DESIGNED AROUND LIGHT.",
      subtitle: "Every angle reveals a different brilliance.",
      topRight: {
        label: "THE SETTING",
        desc: "An elegant form designed to frame the center stone."
      },
      bottomLeft: {
        title: "LIGHT DYNAMICS",
        subtitle: "Total Reflection",
        desc: "Crafted to amplify fire and scintillation from every viewing angle."
      },
      bottomRight: {
        title: "PRONG GEOMETRY",
        subtitle: "Minimal Weight",
        desc: "Four-prong architecture providing weightless structural security."
      },
      ctaText: "EXPLORE THE COLLECTION",
      positionClass: "top-24 sm:top-28 lg:top-32 left-6 sm:left-12 lg:left-20 text-left"
    },
    {
      id: "03",
      sectionId: "razo-chapter-facets",
      chapterClass: "chapter-facets",
      positionClasses: "hero-text-left hero-text-top",
      number: "RAZO HIGH JEWELRY",
      eyebrow: "RAZO HIGH JEWELRY",
      enterRange: [0.38, 0.48],
      exitRange: [0.55, 0.65],
      title: "THE BEAUTY OF EVERY FACET.",
      subtitle: "Precision, symmetry and the art of reflection.",
      topRight: {
        label: "THE DIAMOND",
        desc: "A captivating play of light and brilliance."
      },
      bottomLeft: {
        title: "57 FACETS",
        subtitle: "Mathematical Symmetry",
        desc: "Precise proportional cut engineering optimal light dispersion."
      },
      bottomRight: {
        title: "D FLAWLESS",
        subtitle: "Collector Grade",
        desc: "Rare diamond clarity selected for pure crystalline brilliance."
      },
      ctaText: "EXPLORE THE COLLECTION",
      positionClass: "top-24 sm:top-28 lg:top-32 left-6 sm:left-12 lg:left-20 text-left"
    },
    {
      id: "04",
      sectionId: "razo-chapter-macro",
      chapterClass: "chapter-macro",
      positionClasses: "hero-text-left hero-text-top",
      number: "RAZO MACRO",
      eyebrow: "RAZO MACRO",
      enterRange: [0.59, 0.69],
      exitRange: [0.76, 0.85],
      title: "A CLOSER LOOK AT FOREVER.",
      subtitle: "Discover the details that make every diamond unique.",
      topRight: {
        label: "BRILLIANCE IN DETAIL",
        desc: "Every facet has its own story to tell."
      },
      bottomLeft: {
        title: "ATELIER CRAFT",
        subtitle: "Microscopic Polish",
        desc: "Finished by master craftsmen with zero excessive metal bulk."
      },
      bottomRight: {
        title: "18K ROYAL GOLD",
        subtitle: "Hand-Polished",
        desc: "Mirror-buffed precious alloy for enduring heirloom warmth."
      },
      ctaText: "EXPLORE THE COLLECTION",
      positionClass: "top-24 sm:top-28 lg:top-32 left-6 sm:left-12 lg:left-20 text-left"
    },
    {
      id: "05",
      sectionId: "razo-chapter-reveal",
      chapterClass: "chapter-reveal",
      positionClasses: "hero-text-left hero-text-top",
      number: "RAZO HEIRLOOM",
      eyebrow: "RAZO HEIRLOOM",
      enterRange: [0.79, 0.88],
      exitRange: [0.94, 1.00],
      title: "MORE THAN A JEWEL,\nA STORY.",
      subtitle: "A symbol of moments that become memories.",
      topRight: {
        label: "THE HEIRLOOM",
        desc: "A symbol of moments that become memories."
      },
      bottomLeft: {
        title: "HERITAGE ATELIER",
        subtitle: "Kozhikode Studio",
        desc: "Bespoke commissions crafted with generational master craftsmanship."
      },
      bottomRight: {
        title: "ETERNAL VALUE",
        subtitle: "Certified Integrity",
        desc: "100% conflict-free natural diamonds with BIS and GIA certification."
      },
      ctaText: "EXPLORE THE COLLECTION",
      positionClass: "top-24 sm:top-28 lg:top-32 left-6 sm:left-12 lg:left-20 text-left"
    }
  ], []);

  // Direct GPU-composited DOM updates for camera, overlapping chapter dissolves & hero-to-category veil
  const applyScrollVisuals = useCallback((p) => {
    const reduced = prefersReducedMotion();

    if (stageRef.current) {
      if (reduced) {
        stageRef.current.style.transform = 'none';
      } else {
        const isMobile = canvasMetricsRef.current.width > 0
          ? canvasMetricsRef.current.width < 768
          : (typeof window !== 'undefined' && window.innerWidth < 768);
        // Gradual dolly-in during core chapters and smooth dolly-out toward the final reveal (starts & ends centered)
        const bell = Math.sin(p * Math.PI);
        const dollyCurve = 0.5 - 0.5 * Math.cos(Math.min(1, p * 1.15) * Math.PI * 2);
        const scale = (1.0 + dollyCurve * (isMobile ? 0.032 : 0.055)).toFixed(4);
        const panX = (bell * Math.sin(p * Math.PI * 2) * (isMobile ? 3 : 10)).toFixed(2);
        const panY = (-bell * (isMobile ? 3 : 7)).toFixed(2);
        const rotate = isMobile ? '0' : (bell * Math.sin(p * Math.PI * 2) * 0.16).toFixed(3);
        stageRef.current.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale}) rotate(${rotate}deg)`;
      }
    }

    // Soft transition veil settling hero luminance seamlessly into CategoryGrid (#0D0315)
    if (exitVeilRef.current) {
      const exitT = p > 0.88 ? smoothstep((p - 0.88) / 0.12) : 0;
      exitVeilRef.current.style.opacity = (exitT * 0.88).toFixed(3);
    }

    // Gently fade the scroll prompt as the hero completes into CategoryGrid
    if (indicatorRef.current) {
      const indOpacity = p > 0.88 ? 1 - smoothstep((p - 0.88) / 0.10) : 1;
      indicatorRef.current.style.opacity = indOpacity.toFixed(3);
      indicatorRef.current.style.pointerEvents = indOpacity < 0.1 ? 'none' : 'auto';
    }

    chapters.forEach((ch) => {
      const idx = Number(ch.id) - 1;
      const el = chapterRefs.current[idx];
      if (!el) return;

      const [enterStart, enterFull] = ch.enterRange;
      const [exitStart, exitEnd] = ch.exitRange;

      if (p < enterStart || p > exitEnd) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        return;
      }

      let opacity = 1;
      let translateY = 0;
      let scale = 1;

      if (enterFull > enterStart && p < enterFull) {
        const t = smoothstep((p - enterStart) / (enterFull - enterStart));
        opacity = t;
        translateY = reduced ? 0 : (1 - t) * 24;
        scale = reduced ? 1 : 0.988 + t * 0.012;
      } else if (exitEnd > exitStart && p > exitStart) {
        const t = smoothstep((p - exitStart) / (exitEnd - exitStart));
        opacity = 1 - t;
        translateY = reduced ? 0 : -t * 24;
        scale = reduced ? 1 : 1 - t * 0.012;
      }

      if (opacity <= 0.005) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
      } else {
        el.style.visibility = 'visible';
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = reduced
          ? 'none'
          : `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }
    });
  }, [chapters]);

  // Unified rAF damper: interpolates scroll progress smoothly across wheel, trackpad & touch
  const scheduleRenderLoop = useCallback(() => {
    if (animRafRef.current !== null) return;
    lastTickTimeRef.current = performance.now();

    const step = (now) => {
      animRafRef.current = null;
      if (!isActiveRef.current) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTickTimeRef.current) / 1000));
      lastTickTimeRef.current = now;

      const target = targetProgressRef.current;
      let visual = visualProgressRef.current;

      if (prefersReducedMotion()) {
        visual = target;
      } else {
        const alpha = 1 - Math.exp(-16 * dt);
        visual += (target - visual) * alpha;
        if (Math.abs(target - visual) < 0.00015) {
          visual = target;
        }
      }

      visualProgressRef.current = visual;
      scrollProgressRef.current = visual;

      if (Math.abs(visual - lastRenderedProgressRef.current) > 0.00004) {
        lastRenderedProgressRef.current = visual;
        applyScrollVisuals(visual);

        const frameIdx = Math.min(
          TOTAL_FRAMES - 1,
          Math.max(0, Math.round(visual * (TOTAL_FRAMES - 1)))
        );
        currentFrameRef.current = frameIdx;
        if (lastDrawnFrameRef.current !== frameIdx) {
          drawFrameOnCanvas(frameIdx);
        }
      }

      if (Math.abs(target - visual) > 0.00015) {
        animRafRef.current = requestAnimationFrame(step);
      }
    };

    animRafRef.current = requestAnimationFrame(step);
  }, [applyScrollVisuals, drawFrameOnCanvas]);

  // =========================================================================
  // MASTER FLUID SCROLL SYSTEM (Synced with Unified GSAP Smooth Wheel Engine)
  // =========================================================================
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    applyScrollVisuals(0);

    const ctx = gsap.context(() => {
      scrollTriggerRef.current = ScrollTrigger.create({
        id: 'hero-master-trigger',
        trigger: container,
        start: 'top top',
        end: () => (window.innerWidth < 768 ? '+=340%' : '+=420%'),
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (!isActiveRef.current) return;
          targetProgressRef.current = self.progress;
          scheduleRenderLoop();
        }
      });
    }, container);

    return () => {
      if (animRafRef.current !== null) {
        cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }
      ctx.revert();
    };
  }, [applyScrollVisuals, scheduleRenderLoop]);

  // Refresh ScrollTrigger cleanly when Home view becomes visible again
  useEffect(() => {
    if (!isActive) return;
    const raf = requestAnimationFrame(() => {
      measureCanvas();
      ScrollTrigger.refresh();
      const st = scrollTriggerRef.current;
      const p = st ? st.progress : scrollProgressRef.current;
      targetProgressRef.current = p;
      visualProgressRef.current = p;
      lastRenderedProgressRef.current = p;
      const frameIdx = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(p * (TOTAL_FRAMES - 1))));
      currentFrameRef.current = frameIdx;
      drawFrameOnCanvas(frameIdx);
      applyScrollVisuals(p);
    });
    return () => cancelAnimationFrame(raf);
  }, [isActive, drawFrameOnCanvas, applyScrollVisuals, measureCanvas]);

  // Helper to determine the current chapter index (0..4) based on scroll progress
  const getChapterIndex = useCallback((p) => {
    if (p < 0.16) return 0;
    if (p < 0.38) return 1;
    if (p < 0.60) return 2;
    if (p < 0.80) return 3;
    return 4;
  }, []);

  // Smoothly scroll to a specific chapter index (0..4) when clicking Discover or using Arrow keys
  const scrollToChapter = useCallback((targetIndex) => {
    const st = scrollTriggerRef.current;
    if (!st) return;

    const totalDist = st.end - st.start;
    const targetProgress = CHAPTER_TARGETS[targetIndex];
    const targetY = Math.round(st.start + totalDist * targetProgress);
    smoothScrollToY(targetY, { duration: 1.25, ease: 'power2.inOut' });
  }, []);

  // Smoothly scroll to the Category collection section below the hero
  const scrollToCategorySection = useCallback(() => {
    if (!scrollToElementById('razo-collections', { offset: 76, duration: 1.35, ease: 'power2.inOut' })) {
      const st = scrollTriggerRef.current;
      if (st) smoothScrollToY(Math.round(st.end + 20), { duration: 1.35, ease: 'power2.inOut' });
    }
  }, []);

  // One-click chapter step on the "SCROLL TO DISCOVER" / down arrow
  const handleScrollButtonClick = useCallback((e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const st = scrollTriggerRef.current;
    if (!st) return;

    const currentIdx = getChapterIndex(st.progress);
    if (currentIdx < 4) {
      scrollToChapter(currentIdx + 1);
    } else {
      scrollToCategorySection();
    }
  }, [getChapterIndex, scrollToChapter, scrollToCategorySection]);

  // Keyboard chapter navigation only when Home is active, inside Hero, and not in an input/modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isActiveRef.current) return;
      if (document.body.style.overflow === 'hidden') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const st = scrollTriggerRef.current;
      if (!st) return;

      const currentScroll = window.scrollY;
      const isInHero = currentScroll >= (st.start - 40) && currentScroll <= (st.end + 30);
      if (!isInHero) return;

      if (['ArrowDown', 'PageDown'].includes(e.key)) {
        e.preventDefault();
        const currentIdx = getChapterIndex(st.progress);
        if (currentIdx < 4) {
          scrollToChapter(currentIdx + 1);
        } else {
          scrollToCategorySection();
        }
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        const currentIdx = getChapterIndex(st.progress);
        if (currentIdx > 0) {
          e.preventDefault();
          scrollToChapter(currentIdx - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [getChapterIndex, scrollToChapter, scrollToCategorySection]);

  return (
    <div id="razo-hero-outer-boundary" className="relative w-full">
      <section
        ref={containerRef}
        id="razo-hero"
        className="relative w-full h-[100dvh] md:h-screen bg-[#120719] text-[#F6F1E8] overflow-hidden select-none hero-section scroll-sequence"
      >
        {/* =================================================================== */}
        {/* VIRTUAL CAMERA RIG (Continuous Dolly, Pan, Tilt & Parallax Engine)  */}
        {/* =================================================================== */}
        <div
          ref={stageRef}
          id="razo-hero-stage"
          className="absolute inset-0 w-full h-full flex items-center justify-center will-change-transform hero-visual-stage scroll-sequence-stage"
        >
          <canvas
            ref={canvasRef}
            id="razo-hero-canvas"
            className="w-full h-full object-cover block hero-frame-canvas"
          />
        </div>

        {/* Both Sides Luxury Seamless Edge Blend Overlays (Desktop/Tablet) */}
        <div
          id="razo-hero-edge-blend-left"
          className="hidden md:block absolute inset-y-0 left-0 w-32 sm:w-64 lg:w-96 bg-gradient-to-r from-[#120719] via-[#120719]/80 to-transparent pointer-events-none z-10 hero-edge-blend-left"
        />
        <div
          id="razo-hero-edge-blend-right"
          className="hidden md:block absolute inset-y-0 right-0 w-32 sm:w-64 lg:w-96 bg-gradient-to-l from-[#120719] via-[#120719]/80 to-transparent pointer-events-none z-10 hero-edge-blend-right"
        />

        {/* Atmospheric Gold Scintillation Ambient Glow */}
        <div
          className="absolute inset-0 pointer-events-none mix-blend-screen opacity-25"
          style={{
            background: `radial-gradient(circle at 50% 45%, rgba(229, 201, 155, 0.16) 0%, rgba(18, 7, 25, 0) 70%)`
          }}
        />

        {/* Hero-to-Category Seamless Velvet Exit Veil */}
        <div
          ref={exitVeilRef}
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0D0315]/40 via-[#0D0315]/80 to-[#0D0315] pointer-events-none z-20"
          style={{ opacity: 0 }}
        />

        {/* Loading overlay while frames cache */}
        {!initialLoaded && (
          <div className="absolute inset-0 bg-[#120719] flex flex-col items-center justify-center z-50">
            <div className="w-12 h-12 border-2 border-[#E5C99B]/20 border-t-[#E5C99B] rounded-full animate-spin mb-4" />
            <span className="font-cinzel text-xs tracking-[0.3em] text-[#E5C99B] uppercase">
              Initializing Master Film · {loadPercentage}%
            </span>
            <span className="text-[11px] text-[#F6F1E8]/50 mt-1 font-sans">
              Calibrating continuous camera optics & frame sequence...
            </span>
          </div>
        )}

        {/* =================================================================== */}
        {/* CHAPTER TEXT LAYERS WITH 70% STATIONARY READABLE HOLD               */}
        {/* 15% transition in | 70% stationary hold | 15% transition out        */}
        {/* =================================================================== */}
        <div className="absolute inset-0 pointer-events-none z-30">
          {chapters.map((ch, idx) => (
            <div
              key={ch.id}
              ref={(el) => { chapterRefs.current[idx] = el; }}
              id={ch.sectionId}
              className={`absolute inset-0 pointer-events-none will-change-transform ${ch.chapterClass} hero-chapter hero-copy`}
              style={{
                opacity: idx === 0 ? 1 : 0,
                visibility: idx === 0 ? 'visible' : 'hidden',
                transform: 'translate3d(0, 0, 0)'
              }}
            >
              {/* ========================================================= */}
              {/* TOP-LEFT / MOBILE UPPER: EDITORIAL TITLE, SUBTITLE & CTA  */}
              {/* ========================================================= */}
              <div
                id={idx === 0 ? "razo-hero-intro" : undefined}
                className="absolute top-[11%] sm:top-[12%] md:top-28 lg:top-32 left-0 right-0 md:left-12 lg:left-20 md:right-auto px-7 md:px-0 text-left pointer-events-auto"
              >
                <div className="max-w-[360px] mx-auto md:max-w-[460px] lg:max-w-[520px] md:mx-0">
                  {/* Eyebrow Label: RAZO DIAMONDS followed by fine horizontal gold rule */}
                  <div className="flex items-center gap-3 mb-2.5 sm:mb-4">
                    <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.28em] text-[#E5C99B] font-medium shrink-0">
                      {ch.eyebrow}
                    </span>
                    <div className="h-[1px] w-16 sm:w-20 md:w-16 bg-[#E5C99B]/40" />
                  </div>

                  {/* Main Feature Title: Cinzel Roman serif, warm metallic gold, large caps */}
                  <h1
                    id={idx === 0 ? "razo-hero-title" : undefined}
                    className="font-cinzel text-[28px] sm:text-4xl lg:text-[42px] font-normal leading-[1.13] text-[#E5C99B] tracking-[0.06em] mb-2.5 sm:mb-3 drop-shadow-2xl uppercase whitespace-pre-line hero-chapter-title"
                  >
                    {ch.title}
                  </h1>

                  {/* Subtitle: Cormorant Garamond serif italic */}
                  <p
                    id={idx === 0 ? "razo-hero-subtitle" : undefined}
                    className="font-editorial italic text-[15px] sm:text-base lg:text-lg text-[#F6F1E8]/90 leading-relaxed font-light mb-5 sm:mb-6 drop-shadow hero-chapter-subtitle"
                  >
                    {ch.subtitle}
                  </p>

                  {/* CTA Button: Centered on mobile portrait, left-aligned on desktop */}
                  <div className="flex items-center justify-center md:justify-start gap-4">
                    <button
                      onClick={onExploreCollection}
                      className="inline-flex items-center gap-3 px-6 py-2.5 border border-[#E5C99B]/60 hover:border-[#E5C99B] bg-[#120719]/35 hover:bg-[#E5C99B] text-[#E5C99B] hover:text-[#120719] text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.22em] transition-all duration-300 backdrop-blur-sm cursor-pointer hero-cta-primary shadow-sm"
                    >
                      <span>{ch.ctaText}</span>
                      <span className="text-xs">→</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ========================================================= */}
              {/* TOP-RIGHT: FEATURE BADGE WITH PRECEDING HORIZONTAL LINE   */}
              {/* ========================================================= */}
              {ch.topRight && (
                <div className="absolute top-24 sm:top-28 lg:top-32 right-6 sm:right-12 lg:right-20 pointer-events-none hidden md:block text-right">
                  <div className="flex items-center justify-end gap-3 mb-1">
                    <div className="h-[1px] w-10 sm:w-14 bg-[#E5C99B]/40" />
                    <span className="font-cinzel text-xs sm:text-sm uppercase tracking-[0.25em] text-[#E5C99B] font-medium">
                      {ch.topRight.label}
                    </span>
                  </div>
                  <p className="font-editorial italic text-xs sm:text-sm text-[#F6F1E8]/75">
                    {ch.topRight.desc}
                  </p>
                </div>
              )}

              {/* ========================================================= */}
              {/* MOBILE BOTTOM 2-COLUMN CALLOUT BAR                        */}
              {/* ========================================================= */}
              {(ch.bottomLeft || ch.bottomRight) && (
                <div className="flex md:hidden absolute bottom-5 left-4 right-4 items-center justify-center pointer-events-none">
                  <div className="flex items-center w-full max-w-[360px] mx-auto">
                    {ch.bottomLeft && (
                      <div className="flex-1 flex items-start justify-center gap-2.5 pr-3">
                        <div className="mt-0.5 text-[#E5C99B] shrink-0">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                            <path d="M6 3h12l4 7-10 11L2 10l4-7z" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 10h20" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M12 21L8 10l2-7h4l2 7-4 11z" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="font-sans text-[9px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold leading-tight truncate">
                            {ch.bottomLeft.title}
                          </div>
                          <div className="font-editorial italic text-[12px] text-[#F6F1E8]/85 leading-snug truncate">
                            {ch.bottomLeft.subtitle}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="w-[1px] h-7 bg-[#E5C99B]/25 shrink-0" />

                    {ch.bottomRight && (
                      <div className="flex-1 flex items-start justify-center gap-2.5 pl-3 pointer-events-auto">
                        <div className="mt-0.5 text-[#E5C99B] shrink-0">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                            <circle cx="12" cy="14" r="7" />
                            <path d="M10 7L12 4L14 7" strokeLinecap="round" strokeLinejoin="round" />
                            <circle cx="12" cy="4" r="1" fill="currentColor" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="font-sans text-[9px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold leading-tight truncate">
                            {ch.bottomRight.title}
                          </div>
                          <div className="font-editorial italic text-[12px] text-[#F6F1E8]/85 leading-snug truncate">
                            {ch.bottomRight.subtitle}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* BOTTOM-LEFT: DIAMOND CENTERPIECE MATERIAL CALLOUT (DESKTOP) */}
              {/* ========================================================= */}
              {ch.bottomLeft && (
                <div className="absolute bottom-10 sm:bottom-14 left-6 sm:left-12 lg:left-20 pointer-events-none hidden md:flex items-start gap-3.5 max-w-[280px]">
                  <div className="mt-0.5 text-[#E5C99B] shrink-0">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                      <path d="M6 3h12l4 7-10 11L2 10l4-7z" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M2 10h20" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M12 21L8 10l2-7h4l2 7-4 11z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E5C99B] font-semibold">
                      {ch.bottomLeft.title}
                    </div>
                    <div className="font-editorial italic text-xs sm:text-sm text-[#F6F1E8]/90">
                      {ch.bottomLeft.subtitle}
                    </div>
                    <p className="font-sans text-[10px] text-[#F6F1E8]/60 leading-relaxed pt-0.5">
                      {ch.bottomLeft.desc}
                    </p>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* BOTTOM-RIGHT: PRECIOUS METAL SETTING CALLOUT (DESKTOP)    */}
              {/* ========================================================= */}
              {ch.bottomRight && (
                <div
                  id={idx === 0 ? "razo-diamond-details" : undefined}
                  className="absolute bottom-10 sm:bottom-14 right-6 sm:right-12 lg:right-20 pointer-events-auto hidden md:flex items-start gap-3.5 max-w-[280px] hero-detail-panel"
                >
                  <div className="mt-0.5 text-[#E5C99B] shrink-0">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                      <circle cx="12" cy="14" r="7" />
                      <path d="M10 7L12 4L14 7" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="12" cy="4" r="1" fill="currentColor" />
                    </svg>
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E5C99B] font-semibold hero-detail-label">
                      {ch.bottomRight.title}
                    </div>
                    <div className="font-editorial italic text-xs sm:text-sm text-[#F6F1E8]/90 hero-detail-description">
                      {ch.bottomRight.subtitle}
                    </div>
                    <p className="font-sans text-[10px] text-[#F6F1E8]/60 leading-relaxed pt-0.5">
                      {ch.bottomRight.desc}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* =================================================================== */}
        {/* BOTTOM CENTER: MINIMALIST SCROLL TO DISCOVER INDICATOR              */}
        {/* =================================================================== */}
        <div
          ref={indicatorRef}
          id="razo-scroll-indicator"
          className="absolute bottom-[86px] md:bottom-8 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center hero-scroll-indicator scroll-sequence-progress pointer-events-auto select-none transition-opacity duration-200 whitespace-nowrap"
        >
          <button
            id="razo-scroll-prompt"
            onClick={handleScrollButtonClick}
            className="flex flex-col items-center gap-1.5 text-center group cursor-pointer hero-scroll-prompt outline-none focus:outline-none transition-transform"
            title="Click to advance to the next chapter of craftsmanship"
            aria-label="Scroll to next chapter"
          >
            <span className="text-[9px] sm:text-[10px] font-sans uppercase tracking-[0.28em] text-[#E5C99B]/85 group-hover:text-[#E5C99B] font-medium transition-colors hero-scroll-text">
              SCROLL TO DISCOVER
            </span>
            <div className="relative flex flex-col items-center">
              <span className="w-[1px] h-2 bg-[#E5C99B]/45 -mb-1 md:hidden" aria-hidden="true" />
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#E5C99B]/55 group-hover:border-[#E5C99B] group-hover:bg-[#E5C99B]/20 flex items-center justify-center text-[#E5C99B] group-hover:scale-110 transition-all shadow-[0_0_15px_rgba(229,201,155,0.25)]">
                <ArrowDown className="w-3.5 h-3.5 animate-bounce hero-scroll-icon" />
              </div>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
