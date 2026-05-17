"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type PendulumState = {
  a1: number;
  a2: number;
  v1: number;
  v2: number;
  l1: number;
  l2: number;
  m1: number;
  m2: number;
};

type Point = {
  x: number;
  y: number;
};

type TrailPoint = Point & {
  life: number;
  radius: number;
  seed: number;
  targetOrder: number;
  targetX: number;
  targetY: number;
};

type TextParticle = Point & {
  order: number;
  jitter: number;
  radius: number;
};

type Bird = Point & {
  vx: number;
  vy: number;
  seed: number;
  size: number;
  phase: number;
};

type BirdGlyph = Point & {
  sourceIndex: number;
  seed: number;
  radius: number;
  order: number;
};

type DoublePendulumHeroProps = {
  phrase?: string;
};

const DEFAULT_PHRASE = "hi, i'm akshay!";
const TWO_PI = Math.PI * 2;
const PAPER = "#f7f1e8";
const INK = { r: 31, g: 49, b: 58 };
const MUTED_GOLD = { r: 183, g: 154, b: 98 };
const SOFT_CYAN = { r: 125, g: 183, b: 189 };

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const lerp = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const rgba = (
  color: { r: number; g: number; b: number },
  alpha: number,
) => `rgba(${color.r}, ${color.g}, ${color.b}, ${clamp(alpha)})`;

const hash2 = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return value - Math.floor(value);
};

function getPendulumPositions(state: PendulumState, pivot: Point) {
  const p1 = {
    x: pivot.x + state.l1 * Math.sin(state.a1),
    y: pivot.y + state.l1 * Math.cos(state.a1),
  };
  const p2 = {
    x: p1.x + state.l2 * Math.sin(state.a2),
    y: p1.y + state.l2 * Math.cos(state.a2),
  };

  return { p1, p2 };
}

function stepPendulum(
  state: PendulumState,
  energy: number,
  seconds: number,
  dt: number,
) {
  const { a1, a2, v1, v2, l1, l2, m1, m2 } = state;
  const g = lerp(0.34, 0.58, energy);
  const delta = a1 - a2;
  const den = 2 * m1 + m2 - m2 * Math.cos(2 * delta);

  // Standard double-pendulum acceleration with a small scroll-driven drive.
  const a1Acc =
    (-g * (2 * m1 + m2) * Math.sin(a1) -
      m2 * g * Math.sin(a1 - 2 * a2) -
      2 *
        Math.sin(delta) *
        m2 *
        (v2 * v2 * l2 + v1 * v1 * l1 * Math.cos(delta))) /
    (l1 * den);

  const a2Acc =
    (2 *
      Math.sin(delta) *
      (v1 * v1 * l1 * (m1 + m2) +
        g * (m1 + m2) * Math.cos(a1) +
        v2 * v2 * l2 * m2 * Math.cos(delta))) /
    (l2 * den);

  const normalizedDt = dt * 60;
  const drive = energy * 0.0032;
  const agitation = smoothstep(0.16, 0.78, energy);

  state.v1 +=
    a1Acc * normalizedDt +
    Math.sin(seconds * lerp(1.1, 3.4, energy)) * drive;
  state.v2 +=
    a2Acc * normalizedDt +
    Math.cos(seconds * lerp(1.7, 4.8, energy)) * drive * 1.45 +
    Math.sin(seconds * 6.3 + Math.cos(seconds * 1.9)) * drive * agitation;

  const damping = lerp(0.9984, 0.9962, agitation);
  state.v1 = clamp(state.v1 * damping, -0.36, 0.36);
  state.v2 = clamp(state.v2 * damping, -0.42, 0.42);

  state.a1 += state.v1 * normalizedDt * lerp(0.74, 1.18, energy);
  state.a2 += state.v2 * normalizedDt * lerp(0.78, 1.34, energy);
}

function buildTextParticles(
  width: number,
  height: number,
  phrase: string,
): TextParticle[] {
  if (width <= 0 || height <= 0) {
    return [];
  }

  const canvasWidth = Math.max(1, Math.floor(width));
  const canvasHeight = Math.max(1, Math.floor(height));
  const offscreen = document.createElement("canvas");
  offscreen.width = canvasWidth;
  offscreen.height = canvasHeight;

  const context = offscreen.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return [];
  }

  const fontSize = clamp(width * 0.082, 42, 112);
  const textY = height * (width < 680 ? 0.58 : 0.56);

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  context.fillStyle = "#000";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `500 ${fontSize}px Georgia, "Times New Roman", serif`;
  context.fillText(phrase, width * 0.5, textY);

  const imageData = context.getImageData(0, 0, canvasWidth, canvasHeight);
  const metrics = context.measureText(phrase);
  const left = width * 0.5 - metrics.width * 0.5;
  const top = textY - fontSize * 0.62;
  const step = width < 520 ? 5 : 4;
  const particles: TextParticle[] = [];

  for (let y = 0; y < canvasHeight; y += step) {
    for (let x = 0; x < canvasWidth; x += step) {
      const index = (y * canvasWidth + x) * 4 + 3;
      const alpha = imageData.data[index];

      if (alpha < 90 || hash2(x, y) < 0.2) {
        continue;
      }

      const horizontal = clamp((x - left) / Math.max(metrics.width, 1));
      const vertical = clamp((y - top) / Math.max(fontSize * 1.24, 1));
      const jitter = hash2(x + 19.7, y - 42.3);
      const order = clamp(
        horizontal * 0.84 + vertical * 0.1 + (jitter - 0.5) * 0.09,
      );

      particles.push({
        x,
        y,
        order,
        jitter,
        radius: lerp(0.72, width < 700 ? 1.45 : 1.85, hash2(x - 4, y + 8)),
      });
    }
  }

  return particles.sort((a, b) => a.order - b.order);
}

function buildBirdArrowGlyphs(
  width: number,
  height: number,
  sourceCount: number,
): BirdGlyph[] {
  if (width <= 0 || height <= 0) {
    return [];
  }

  const centerX = width * 0.5;
  const centerY = height * (width < 680 ? 0.78 : 0.8);
  const length = clamp(width * (width < 680 ? 0.3 : 0.19), 132, 270);
  const headLength = length * 0.34;
  const shaftThickness = clamp(width * 0.008, 5.5, 10);
  const spacing = width < 680 ? 5.5 : 4.8;
  const left = centerX - length * 0.5;
  const tip = centerX + length * 0.5;
  const shaftEnd = tip - headLength;
  const glyphs: BirdGlyph[] = [];

  const addGlyph = (x: number, y: number) => {
    const seed = hash2(x + 17.2, y - 42.8);

    if (seed < 0.07) {
      return;
    }

    glyphs.push({
      x,
      y,
      sourceIndex: Math.floor(seed * Math.max(sourceCount, 1)),
      seed,
      radius: lerp(0.74, width < 700 ? 1.42 : 1.62, hash2(x - 6.1, y + 9.4)),
      order: clamp((x - left) / Math.max(length, 1) + (seed - 0.5) * 0.08),
    });
  };

  for (let x = left; x <= shaftEnd; x += spacing) {
    for (
      let yOffset = -shaftThickness;
      yOffset <= shaftThickness;
      yOffset += spacing
    ) {
      addGlyph(x, centerY + yOffset);
    }
  }

  for (let x = shaftEnd; x <= tip; x += spacing) {
    const t = clamp((x - shaftEnd) / Math.max(headLength, 1));
    const halfHeight = lerp(headLength * 0.45, spacing * 0.28, t);

    for (let yOffset = -halfHeight; yOffset <= halfHeight; yOffset += spacing) {
      addGlyph(x, centerY + yOffset);
    }
  }

  return glyphs.sort((a, b) => a.order - b.order);
}

function createTracePoint(
  source: Point,
  textParticles: TextParticle[],
  traceIndex: number,
  energy: number,
): TrailPoint {
  const target = textParticles[traceIndex % Math.max(textParticles.length, 1)];
  const seed = hash2(source.x + traceIndex * 7.1, source.y - traceIndex * 3.3);

  return {
    x: source.x,
    y: source.y,
    life: 1,
    radius: (target?.radius ?? lerp(0.75, 1.35, seed)) * lerp(0.9, 1.18, energy),
    seed,
    targetOrder: target?.order ?? seed,
    targetX: target?.x ?? source.x,
    targetY: target?.y ?? source.y,
  };
}

function drawMorphingTrail(
  context: CanvasRenderingContext2D,
  trail: TrailPoint[],
  traceOpacity: number,
  morph: number,
  energy: number,
  seconds: number,
) {
  if (traceOpacity <= 0.01 || trail.length < 2) {
    return;
  }

  const connectorPath = new Path2D();
  const cyanPaths = [new Path2D(), new Path2D(), new Path2D()];
  const inkPaths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  const hasCyanPath = [false, false, false];
  const hasInkPath = [false, false, false, false];
  const connectorStride = trail.length > 2800 ? 3 : trail.length > 1700 ? 2 : 1;
  const maxJump = lerp(70, 150, energy);
  const maxJumpSq = maxJump * maxJump;
  let hasConnectorPath = false;
  let hasPrevious = false;
  let previousX = 0;
  let previousY = 0;
  let previousMorph = 0;

  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";

  for (let index = 0; index < trail.length; index += 1) {
    const point = trail[index];
    const pointMorph = smoothstep(
      point.targetOrder * 0.72,
      point.targetOrder * 0.72 + 0.28,
      morph,
    );
    const restlessness = 1 - pointMorph;
    const animateWobble = pointMorph < 0.985 && morph < 0.995;
    const sourceWobble = animateWobble
      ? Math.sin(seconds * 1.7 + point.seed * 18) * restlessness * 1.8
      : 0;
    const targetWobble = animateWobble
      ? Math.sin(seconds * 1.25 + point.seed * 23) * pointMorph * 0.28
      : 0;
    const x =
      lerp(point.x, point.targetX, pointMorph) +
      sourceWobble +
      targetWobble;
    const y =
      lerp(point.y, point.targetY, pointMorph) +
      (animateWobble
        ? Math.cos(seconds * 1.35 + point.seed * 17) * restlessness * 1.4 +
          Math.cos(seconds * 1.1 + point.seed * 29) * pointMorph * 0.22
        : 0);
    const alpha = point.life * traceOpacity;
    const inkAlpha = alpha * lerp(0.12, 0.78, pointMorph);
    const cyanAlpha = alpha * (1 - pointMorph) * 0.22;

    if (cyanAlpha > 0.01) {
      const bucket = cyanAlpha < 0.07 ? 0 : cyanAlpha < 0.14 ? 1 : 2;
      cyanPaths[bucket].moveTo(x + point.radius * 0.9, y);
      cyanPaths[bucket].arc(x, y, point.radius * 0.9, 0, TWO_PI);
      hasCyanPath[bucket] = true;
    }

    if (inkAlpha > 0.01) {
      const bucket =
        inkAlpha < 0.16 ? 0 : inkAlpha < 0.32 ? 1 : inkAlpha < 0.52 ? 2 : 3;
      const radius = point.radius * lerp(0.82, 1.12, pointMorph);
      inkPaths[bucket].moveTo(x + radius, y);
      inkPaths[bucket].arc(x, y, radius, 0, TWO_PI);
      hasInkPath[bucket] = true;
    }

    if (morph < 0.92 && index % connectorStride === 0) {
      const connectorFade = 1 - Math.max(previousMorph, pointMorph) * 0.86;
      const dx = x - previousX;
      const dy = y - previousY;

      if (
        hasPrevious &&
        connectorFade > 0.02 &&
        dx * dx + dy * dy < maxJumpSq
      ) {
        connectorPath.moveTo(previousX, previousY);
        connectorPath.lineTo(x, y);
        hasConnectorPath = true;
      }

      previousX = x;
      previousY = y;
      previousMorph = pointMorph;
      hasPrevious = true;
    }
  }

  if (hasConnectorPath) {
    const connectorAlpha = traceOpacity * lerp(0.25, 0.06, morph);
    context.strokeStyle = rgba(SOFT_CYAN, connectorAlpha);
    context.lineWidth = lerp(0.65, 1.25, energy);
    context.shadowColor = rgba(SOFT_CYAN, connectorAlpha * 0.75);
    context.shadowBlur = lerp(5, 13, energy);
    context.stroke(connectorPath);
  }

  context.shadowBlur = lerp(3, 7, morph);
  context.shadowColor = rgba(SOFT_CYAN, 0.1);
  [0.045, 0.1, 0.17].forEach((alpha, index) => {
    if (!hasCyanPath[index]) {
      return;
    }

    context.fillStyle = rgba(SOFT_CYAN, alpha);
    context.fill(cyanPaths[index]);
  });

  context.shadowBlur = lerp(2, 7, morph);
  context.shadowColor = rgba(MUTED_GOLD, morph * 0.1);
  [0.11, 0.23, 0.4, 0.58].forEach((alpha, index) => {
    if (!hasInkPath[index]) {
      return;
    }

    context.fillStyle = rgba(INK, alpha);
    context.fill(inkPaths[index]);
  });

  context.restore();
}

function drawPendulum(
  context: CanvasRenderingContext2D,
  pivot: Point,
  p1: Point,
  p2: Point,
  width: number,
  energy: number,
  alpha = 1,
) {
  if (alpha <= 0.01) {
    return;
  }

  const bobRadius = clamp(width * 0.0048, 4.2, 6.4);

  context.save();
  context.globalAlpha = alpha;
  context.lineCap = "round";
  context.lineJoin = "round";

  context.beginPath();
  context.arc(pivot.x, pivot.y, 2.4, 0, TWO_PI);
  context.fillStyle = rgba(INK, 0.64);
  context.fill();

  context.beginPath();
  context.moveTo(pivot.x, pivot.y);
  context.lineTo(p1.x, p1.y);
  context.lineTo(p2.x, p2.y);
  context.strokeStyle = rgba(INK, 0.72);
  context.lineWidth = 1.15;
  context.stroke();

  context.beginPath();
  context.arc(p1.x, p1.y, bobRadius * 0.9, 0, TWO_PI);
  context.fillStyle = rgba(PAPER_RGB, 0.94);
  context.strokeStyle = rgba(MUTED_GOLD, 0.72);
  context.lineWidth = 1.15;
  context.fill();
  context.stroke();

  context.beginPath();
  context.arc(p2.x, p2.y, bobRadius * lerp(1, 1.18, energy), 0, TWO_PI);
  context.fillStyle = rgba(INK, 0.84);
  context.shadowColor = rgba(SOFT_CYAN, 0.22 + energy * 0.18);
  context.shadowBlur = lerp(4, 14, energy);
  context.fill();

  context.restore();
}

function createBirds(origin: Point, width: number): Bird[] {
  const count = width < 680 ? 18 : 28;

  return Array.from({ length: count }, (_, index) => {
    const seed = hash2(index * 11.7, origin.x + origin.y);
    const fromLeft = index % 2 === 0;
    const angle = fromLeft ? lerp(-0.55, 0.12, seed) : lerp(Math.PI - 0.12, Math.PI + 0.55, seed);
    const speed = lerp(86, 150, hash2(index, seed * 31));

    return {
      x: fromLeft ? -36 - seed * 90 : width + 36 + seed * 90,
      y: origin.y + (hash2(seed * 9, index) - 0.5) * 150,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      seed,
      size: lerp(4.8, 7.2, hash2(index + 3, seed * 5)),
      phase: seed * TWO_PI,
    };
  });
}

function stepBirds(
  birds: Bird[],
  dt: number,
  seconds: number,
  launchProgress: number,
  width: number,
  height: number,
) {
  const flow = smoothstep(0, 0.5, launchProgress);

  for (const bird of birds) {
    const centerX = width * lerp(0.36, 0.64, bird.seed);
    const centerY = height * lerp(0.66, 0.82, hash2(bird.seed * 7, 2));
    const dx = bird.x - centerX;
    const dy = bird.y - centerY;

    // A small damped oscillator plus a rotational field keeps the flock lively.
    const ax =
      (-dx * 0.5 - dy * 0.18 - bird.vx * 1.14) * flow +
      Math.sin(seconds * 1.4 + bird.phase) * 17;
    const ay =
      (-dy * 0.68 + dx * 0.13 - bird.vy * 1.06) * flow +
      Math.cos(seconds * 1.25 + bird.phase * 0.7) * 13;

    bird.vx += ax * dt;
    bird.vy += ay * dt;
    bird.x += bird.vx * dt;
    bird.y += bird.vy * dt;

    if (bird.x < -120 || bird.x > width + 120) {
      bird.vx *= 0.94;
    }

    if (bird.y < -60 || bird.y > height * 0.88) {
      bird.vy *= 0.92;
    }
  }
}

function drawBirds(
  context: CanvasRenderingContext2D,
  birds: Bird[],
  launchProgress: number,
  seconds: number,
) {
  if (birds.length === 0 || launchProgress <= 0.01) {
    return;
  }

  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = rgba(INK, lerp(0.32, 0.68, launchProgress));
  context.lineWidth = 1.05;

  for (const bird of birds) {
    const wing = Math.sin(seconds * 9.5 + bird.phase) * bird.size * 0.45;
    const direction = Math.atan2(bird.vy, bird.vx) * 0.18;

    context.save();
    context.translate(bird.x, bird.y);
    context.rotate(direction);
    context.beginPath();
    context.moveTo(-bird.size, 0);
    context.quadraticCurveTo(-bird.size * 0.45, -bird.size * 0.58 - wing, 0, 0);
    context.quadraticCurveTo(bird.size * 0.45, -bird.size * 0.58 + wing, bird.size, 0);
    context.stroke();
    context.restore();
  }

  context.restore();
}

function drawBirdGlyphMorph(
  context: CanvasRenderingContext2D,
  birds: Bird[],
  glyphs: BirdGlyph[],
  progress: number,
  seconds: number,
) {
  if (birds.length === 0 || glyphs.length === 0 || progress <= 0.01) {
    return;
  }

  const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  const hasPath = [false, false, false, false];

  for (const glyph of glyphs) {
    const bird = birds[glyph.sourceIndex % birds.length];
    const arrive = smoothstep(glyph.order * 0.58, glyph.order * 0.58 + 0.34, progress);

    if (arrive <= 0) {
      continue;
    }

    const orbit = (1 - arrive) * 18;
    const angle = seconds * lerp(0.55, 1.2, glyph.seed) + glyph.seed * TWO_PI;
    const x =
      lerp(bird.x, glyph.x, arrive) +
      Math.cos(angle) * orbit +
      Math.sin(seconds * 1.4 + glyph.seed * 9) * arrive * 0.35;
    const y =
      lerp(bird.y, glyph.y, arrive) +
      Math.sin(angle) * orbit +
      Math.cos(seconds * 1.1 + glyph.seed * 11) * arrive * 0.28;
    const radius = glyph.radius * lerp(0.82, 1.08, arrive);
    const alpha = arrive * lerp(0.08, 0.68, progress);
    const bucket =
      alpha < 0.16 ? 0 : alpha < 0.3 ? 1 : alpha < 0.48 ? 2 : 3;

    paths[bucket].moveTo(x + radius, y);
    paths[bucket].arc(x, y, radius, 0, TWO_PI);
    hasPath[bucket] = true;
  }

  context.save();
  context.shadowColor = rgba(SOFT_CYAN, 0.1 * progress);
  context.shadowBlur = 7;
  [0.13, 0.25, 0.42, 0.62].forEach((alpha, index) => {
    if (!hasPath[index]) {
      return;
    }

    context.fillStyle = rgba(INK, alpha);
    context.fill(paths[index]);
  });
  context.restore();
}

const PAPER_RGB = { r: 247, g: 241, b: 232 };

export function DoublePendulumHero({
  phrase = DEFAULT_PHRASE,
}: DoublePendulumHeroProps) {
  const [cardsReady, setCardsReady] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);
  const animationProgressRef = useRef(0);
  const cardsReadyRef = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;

    if (!section || !canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const pendulum: PendulumState = {
      a1: Math.PI * 0.72,
      a2: Math.PI * 0.9,
      v1: 0.002,
      v2: -0.001,
      l1: 112,
      l2: 104,
      m1: 1,
      m2: 1,
    };

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let lastTime = performance.now();
    let textParticles: TextParticle[] = [];
    let birdGlyphs: BirdGlyph[] = [];
    let trail: TrailPoint[] = [];
    let birds: Bird[] = [];
    let frame = 0;
    let traceIndex = 0;
    let flockLaunched = false;
    let lastFrameScrollProgress = 0;
    let scrollTempo = 0;

    const updateCue = (progress: number) => {
      if (!cueRef.current) {
        return;
      }

      const opacity = clamp(1 - progress * 4.2);
      cueRef.current.style.opacity = opacity.toFixed(3);
      cueRef.current.style.transform = `translateX(-50%) translateY(${
        (1 - opacity) * 8
      }px)`;
    };

    const updateScrollProgress = () => {
      const travelDistance = Math.max(section.offsetHeight - window.innerHeight, 1);
      const progress = clamp(-section.getBoundingClientRect().top / travelDistance);
      scrollProgressRef.current = progress;
      animationProgressRef.current = Math.max(
        animationProgressRef.current,
        progress,
      );
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const baseLength = clamp(Math.min(width, height) * 0.145, 72, 132);
      pendulum.l1 = baseLength;
      pendulum.l2 = baseLength * (width < 640 ? 0.92 : 0.96);
      textParticles = buildTextParticles(width, height, phrase);
      birdGlyphs = buildBirdArrowGlyphs(width, height, width < 680 ? 18 : 28);
      trail = [];
      birds = [];
      traceIndex = 0;
      flockLaunched = false;
      cardsReadyRef.current = false;
      setCardsReady(false);
      animationProgressRef.current = Math.max(
        animationProgressRef.current,
        scrollProgressRef.current,
      );
      lastFrameScrollProgress = scrollProgressRef.current;
      scrollTempo = 0;

      const seedPivot = {
        x: width * 0.5,
        y: height * (width < 680 ? 0.22 : 0.235),
      };

      for (let index = 0; index < 220; index += 1) {
        stepPendulum(pendulum, 0, index / 60, 0.016);

        if (index % 2 !== 0) {
          continue;
        }

        const { p2 } = getPendulumPositions(pendulum, seedPivot);
        trail.push(createTracePoint(p2, textParticles, traceIndex, 0));
        traceIndex += 1;
      }

      updateScrollProgress();
      updateCue(animationProgressRef.current);
    };

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const draw = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000 || 0.016, 0.033);
      lastTime = time;
      frame += 1;

      const scrollProgress = scrollProgressRef.current;
      const scrollDelta = scrollProgress - lastFrameScrollProgress;
      lastFrameScrollProgress = scrollProgress;
      const scrollVelocity = scrollDelta / Math.max(dt, 0.016);
      scrollTempo = lerp(scrollTempo, clamp(scrollVelocity, -1.5, 2.8), 0.16);

      const baseAutoSpeed = prefersReducedMotion.matches ? 0.014 : 0.045;
      const tempo = clamp(1 + scrollTempo * 0.68, 0.32, 2.75);
      animationProgressRef.current = clamp(
        Math.max(
          scrollProgress,
          animationProgressRef.current + baseAutoSpeed * tempo * dt,
        ),
      );

      const progress = animationProgressRef.current;
      updateCue(progress);
      const seconds = time / 1000;
      const energeticRise = smoothstep(0.08, 0.72, progress);
      const settle = smoothstep(0.84, 1, progress);
      const finale = smoothstep(0.58, 1, progress);
      const birdSequence = smoothstep(0.62, 1, progress);
      const launchProgress = smoothstep(0.62, 0.76, progress);
      const arrowProgress = smoothstep(0.72, 0.96, progress);
      const resetBirds = progress < 0.58;
      const rawEnergy = energeticRise * lerp(1, 0.5, Math.max(settle, finale));
      const energy = prefersReducedMotion.matches ? rawEnergy * 0.18 : rawEnergy;
      const traceOpacity =
        lerp(0.42, 0.94, smoothstep(0, 0.52, progress)) *
        lerp(1, 0.64, finale);
      const morph = smoothstep(0.14, 0.56, progress);
      const verticalSail = smoothstep(0.5, 0.82, progress);
      const pivot = {
        x: width * 0.5,
        y:
          height * (width < 680 ? 0.22 : 0.235) -
          height * lerp(0, width < 680 ? 0.12 : 0.18, verticalSail),
      };

      const steps = prefersReducedMotion.matches ? 1 : 2 + Math.round(energy * 3);
      for (let i = 0; i < steps; i += 1) {
        stepPendulum(pendulum, energy, seconds, dt / steps);
      }

      const { p1, p2 } = getPendulumPositions(pendulum, pivot);

      const spawnCount = prefersReducedMotion.matches
        ? frame % 4 === 0
          ? 1
          : 0
        : Math.floor((lerp(1, 14, morph) + energy * 6) * lerp(1, 0.28, finale));

      for (let index = 0; index < spawnCount; index += 1) {
        const angle = hash2(frame + index * 19.1, traceIndex) * TWO_PI;
        const radius =
          index === 0
            ? 0
            : hash2(traceIndex, frame - index * 5.7) * lerp(1.5, 7, morph);

        trail.push(
          createTracePoint(
            {
              x: p2.x + Math.cos(angle) * radius,
              y: p2.y + Math.sin(angle) * radius,
            },
            textParticles,
            traceIndex,
            energy,
          ),
        );
        traceIndex += 1;
      }

      const lifeDecay = lerp(0.0068, 0.0011, morph);
      const heldLife = smoothstep(0.7, 1, morph);
      let writeIndex = 0;
      for (let index = 0; index < trail.length; index += 1) {
        const point = trail[index];
        point.life = Math.max(
          point.life - lifeDecay,
          heldLife * lerp(0.32, 0.72, point.seed),
        );

        if (point.life > 0.015) {
          trail[writeIndex] = point;
          writeIndex += 1;
        }
      }
      trail.length = writeIndex;

      const maxTrailPoints = Math.min(
        Math.max(width < 720 ? 1600 : 2400, textParticles.length),
        width < 720 ? 2400 : 3800,
      );
      if (trail.length > maxTrailPoints) {
        trail.splice(0, trail.length - maxTrailPoints);
      }

      if (resetBirds) {
        birds = [];
        flockLaunched = false;
        if (cardsReadyRef.current) {
          cardsReadyRef.current = false;
          setCardsReady(false);
        }
      }

      if (launchProgress > 0.02 && !flockLaunched) {
        birds = createBirds(
          {
            x: width * 0.5,
            y: height * (width < 680 ? 0.72 : 0.74),
          },
          width,
        );
        flockLaunched = true;
      }

      if (flockLaunched && !prefersReducedMotion.matches) {
        stepBirds(birds, dt, seconds, launchProgress, width, height);
      }

      const arrowReady = arrowProgress > 0.94;
      if (arrowReady !== cardsReadyRef.current) {
        cardsReadyRef.current = arrowReady;
        setCardsReady(arrowReady);
      }

      context.fillStyle = PAPER;
      context.fillRect(0, 0, width, height);

      drawMorphingTrail(context, trail, traceOpacity, morph, energy, seconds);
      drawPendulum(
        context,
        pivot,
        p1,
        p2,
        width,
        energy,
        1 - smoothstep(0.04, 0.7, birdSequence),
      );

      drawBirds(
        context,
        birds,
        launchProgress * (1 - smoothstep(0.25, 0.82, arrowProgress)),
        seconds,
      );
      drawBirdGlyphMorph(context, birds, birdGlyphs, arrowProgress, seconds);

      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    animationFrame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", updateScrollProgress);
    };
  }, [phrase]);

  return (
    <section className="double-pendulum-hero" ref={sectionRef}>
      <h1 className="sr-only">{phrase}</h1>
      <div className="double-pendulum-hero__sticky">
        <canvas
          ref={canvasRef}
          className="double-pendulum-hero__canvas"
          aria-hidden="true"
        />
        <div ref={cueRef} className="double-pendulum-hero__scroll-cue">
          <span>scroll</span>
          <span className="double-pendulum-hero__scroll-line" />
        </div>
        <Link
          className={`bird-arrow-hitbox${
            cardsReady ? " bird-arrow-hitbox--ready" : ""
          }`}
          href="/resume"
          aria-label="Open resume page"
          aria-disabled={!cardsReady}
          tabIndex={cardsReady ? 0 : -1}
          onClick={(event) => {
            if (!cardsReady) {
              event.preventDefault();
            }
          }}
        >
          <span className="sr-only">Open resume page</span>
        </Link>
      </div>
    </section>
  );
}
