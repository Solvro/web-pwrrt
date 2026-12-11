"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * The car on the landing page: a recording of the line drawing (mesh-car.tsx) swaying, looped.
 * Replaces the live 3D model, which sent the car's geometry (12 MB) to every visitor.
 *
 * Each frame holds two grey layers, one above the other: the car's lines (top half) and the ground rings
 * (bottom half), each already covered where the other is in front. Grey keeps the thin lines sharp (video
 * keeps colour at half the resolution); here each layer gets its own colour (multiply) and the two are added
 * (screen) – together the live drawing, to within a few levels of brightness. The video shows the top half;
 * the rings are copied from the same frame onto a canvas. Black is see-through: the whole frame is laid over
 * the page with "screen".
 *
 * Recorded at 1440×900 (one sway, 28.56 s) from the "srodek" layout; the frame is placed by `.hero-car` in
 * globals.css where the live drawing stood. The model and the recorder are kept outside the repo.
 */

// The crimson the live drawing showed: #af1d29 as three.js stores it (linear light), drawn without conversion.
const LINE_COLOR = "#6d0306";
// The rings' colour, as in mesh-car.tsx.
const GROUND_COLOR = "#3a2a2b";
// One layer of the recording, in px.
const WIDTH = 1596;
const HEIGHT = 972;
const POSTER = "/hero/car-poster.webp";

export function HeroCarVideo({ className }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const context = canvasRef.current?.getContext("2d");
    if (video === null || context === null || context === undefined) {
      return;
    }
    const drawRings = (source: CanvasImageSource) => {
      context.drawImage(source, 0, HEIGHT, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT);
    };

    // the rings from the poster, until the video shows its first frame
    let fromVideo = false;
    const poster = new Image();
    poster.addEventListener("load", () => {
      if (!fromVideo) {
        drawRings(poster);
      }
    });
    poster.src = POSTER;

    // then from every frame the video shows
    let frameRequest = 0;
    const nextFrame = () => {
      const onFrame = () => {
        fromVideo = true;
        drawRings(video);
        nextFrame();
      };
      frameRequest =
        "requestVideoFrameCallback" in video
          ? video.requestVideoFrameCallback(onFrame)
          : requestAnimationFrame(onFrame);
    };
    nextFrame();

    // plays only while on screen, and not at all for those who turned motion off
    const reducedMotion = globalThis.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reducedMotion) {
        video.play().catch(() => {
          // autoplay refused (e.g. power saving): the first frame stays
        });
      } else {
        video.pause();
      }
    });
    observer.observe(video);

    return () => {
      observer.disconnect();
      if ("cancelVideoFrameCallback" in video) {
        video.cancelVideoFrameCallback(frameRequest);
      } else {
        cancelAnimationFrame(frameRequest);
      }
    };
  }, []);

  return (
    // clips sideways only: the rings may reach below the hero, but must not widen the page
    <div
      aria-hidden="true"
      className={cn(
        "[container-type:size] pointer-events-none overflow-x-clip",
        className,
      )}
    >
      <div className="hero-car absolute isolate aspect-[1596/972] mix-blend-screen">
        {/* the car: the video's top half, in crimson */}
        <div className="absolute inset-0 isolate overflow-hidden bg-black">
          <video
            ref={videoRef}
            className="absolute top-0 left-0 h-[200%] w-full max-w-none"
            poster={POSTER}
            muted
            loop
            playsInline
            preload="metadata"
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
          >
            <source src="/hero/car.webm" type='video/webm; codecs="vp9"' />
            <source src="/hero/car.mp4" type="video/mp4" />
          </video>
          <div
            className="absolute inset-0 mix-blend-multiply"
            style={{ backgroundColor: LINE_COLOR }}
          />
        </div>
        {/* the rings: the bottom half, copied from the same frame, in the ground's colour */}
        <div className="absolute inset-0 isolate mix-blend-screen">
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            className="block size-full bg-black"
          />
          <div
            className="absolute inset-0 mix-blend-multiply"
            style={{ backgroundColor: GROUND_COLOR }}
          />
        </div>
      </div>
    </div>
  );
}
