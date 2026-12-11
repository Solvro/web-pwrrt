"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * The car on the landing page: recordings of the line drawing (mesh-car.tsx), so the car's geometry (12 MB)
 * isn't sent to every visitor and can't be downloaded.
 *
 * First the entrance (car-intro): the car is drawn from the rear to the front with a white band on the
 * drawing's edge, as the live drawing did; then the sway (car), looped. The entrance ends where the loop
 * begins, so the switch can't be seen. It starts once the loading screen is going and the hero is on screen;
 * with motion turned off (or videos refused) the finished car stands still (the poster).
 *
 * Each frame holds grey layers one above the other: the car's lines, the ground rings and (entrance only) the
 * white band, each already covered where something is in front. Grey keeps the thin lines sharp (video keeps
 * colour at half the resolution); here each layer gets its colour (multiply) and they are added up – together
 * the live drawing, to within a few levels of brightness. The video shows the top layer; the others are copied
 * from the same frame onto canvases. Black is see-through: the whole frame is laid over the page with "screen".
 *
 * Recorded at 1440×900 from the "srodek" layout; `.hero-car` in globals.css places the frame where the live
 * drawing stood. The model and the recorder (with how to record again) are kept outside the repo.
 */

// The crimson the live drawing showed: #af1d29 as three.js stores it (linear light), drawn without conversion.
const LINE_COLOR = "#6d0306";
// The band: there the drawing mixes the lines' colour with white, so the band adds white minus that colour.
const BAND_COLOR = "#92fcf9";
// The rings' colour, as in mesh-car.tsx.
const GROUND_COLOR = "#3a2a2b";
// One layer of the recordings, in px.
const WIDTH = 1596;
const HEIGHT = 972;
const POSTER = "/hero/car-poster.webp";
// The entrance is recorded at half speed (three layers take too long to draw for 30 frames a second).
const INTRO_SPEED = 2;

/** The loading screen (page-loader.tsx) still covers the page: it lets clicks through once it starts to go. */
function loaderCovers(loader: HTMLElement | null) {
  return (
    loader !== null &&
    loader.style.display !== "none" &&
    loader.style.pointerEvents !== "none"
  );
}

export function HeroCarVideo({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLVideoElement>(null);
  const loopRef = useRef<HTMLVideoElement>(null);
  const ringsRef = useRef<HTMLCanvasElement>(null);
  const bandLayerRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const intro = introRef.current;
    const loop = loopRef.current;
    const bandLayer = bandLayerRef.current;
    const rings = ringsRef.current?.getContext("2d");
    const band = bandRef.current?.getContext("2d");
    if (
      root === null ||
      intro === null ||
      loop === null ||
      bandLayer === null ||
      rings == null ||
      band == null
    ) {
      return;
    }
    const events = new AbortController();
    const { signal } = events;
    const copy = (
      context: CanvasRenderingContext2D,
      source: CanvasImageSource,
      row: number,
    ) => {
      context.drawImage(
        source,
        0,
        row * HEIGHT,
        WIDTH,
        HEIGHT,
        0,
        0,
        WIDTH,
        HEIGHT,
      );
    };

    let phase: "intro" | "loop" = "intro";
    // the finished car, still: motion turned off, or the browser won't play the videos
    let still = globalThis.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // the video shown; the canvases copy the other layers from its frames
    let video = intro;
    const copyFrame = () => {
      copy(rings, video, 1);
      if (phase === "intro") {
        copy(band, video, 2);
      }
    };

    let following: HTMLVideoElement | null = null;
    let frameRequest = 0;
    const stopFollowing = () => {
      if (following === null) {
        return;
      }
      if ("cancelVideoFrameCallback" in following) {
        following.cancelVideoFrameCallback(frameRequest);
      } else {
        cancelAnimationFrame(frameRequest);
      }
      following = null;
    };
    // copy after every frame the video presents
    const follow = (target: HTMLVideoElement) => {
      stopFollowing();
      following = target;
      const request = (callback: () => void) =>
        "requestVideoFrameCallback" in target
          ? target.requestVideoFrameCallback(callback)
          : requestAnimationFrame(callback);
      const onFrame = () => {
        copyFrame();
        frameRequest = request(onFrame);
      };
      frameRequest = request(onFrame);
    };

    const toLoop = (stand: boolean) => {
      if (phase === "loop") {
        return;
      }
      phase = "loop";
      still ||= stand;
      intro.pause();
      stopFollowing();
      video = loop;
      // the loop shows its poster until it plays: the same picture as the entrance's last frame
      loop.hidden = false;
      intro.hidden = true;
      bandLayer.hidden = true;
      if (still) {
        const poster = new Image();
        poster.addEventListener(
          "load",
          () => {
            copy(rings, poster, 1);
          },
          { signal },
        );
        poster.src = POSTER;
      } else {
        // the entrance just played to its end, so the hero is on screen
        follow(loop);
        loop.play().catch(() => {
          // the poster stays
        });
      }
    };

    // plays only while on screen and after the loading screen
    const loader = document.querySelector<HTMLElement>("#pl-loader");
    let visible = false;
    let ready = !loaderCovers(loader);
    const sync = () => {
      if (still) {
        return;
      }
      if (!visible || !ready) {
        video.pause();
        return;
      }
      video.play().catch((error: unknown) => {
        // interrupted by pause(), e.g. scrolled away at once: it plays again when back
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        // autoplay refused (e.g. power saving) or no format this browser plays
        if (phase === "intro") {
          toLoop(true);
        }
      });
    };

    if (still) {
      toLoop(true);
    } else {
      intro.addEventListener("loadeddata", copyFrame, { signal, once: true });
      intro.addEventListener(
        "playing",
        () => {
          loop.preload = "auto";
        },
        { signal, once: true },
      );
      intro.addEventListener(
        "ended",
        () => {
          toLoop(false);
        },
        { signal },
      );
      intro.defaultPlaybackRate = INTRO_SPEED;
      intro.preload = "auto";
      // loads the entrance now (nothing for those who turned motion off); the speed applies from here
      intro.load();
      follow(intro);
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(root);
    const loaderWatch = new MutationObserver(() => {
      const gone = !loaderCovers(loader);
      if (gone !== ready) {
        ready = gone;
        sync();
      }
    });
    if (loader !== null) {
      loaderWatch.observe(loader, {
        attributes: true,
        attributeFilter: ["style"],
      });
    }

    return () => {
      events.abort();
      visibility.disconnect();
      loaderWatch.disconnect();
      stopFollowing();
    };
  }, []);

  return (
    // clips sideways only: the rings may reach below the hero, but must not widen the page
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        "[container-type:size] pointer-events-none overflow-x-clip",
        className,
      )}
    >
      <div className="hero-car absolute isolate aspect-[1596/972] mix-blend-screen">
        {/* the car: the videos' top layer, in crimson */}
        <div className="absolute inset-0 isolate overflow-hidden bg-black">
          <video
            ref={introRef}
            className="absolute top-0 left-0 h-[300%] w-full max-w-none"
            preload="none"
            muted
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
          >
            <source
              src="/hero/car-intro.webm"
              type='video/webm; codecs="vp9"'
            />
            <source src="/hero/car-intro.mp4" type="video/mp4" />
          </video>
          <video
            ref={loopRef}
            hidden
            className="absolute top-0 left-0 h-[200%] w-full max-w-none"
            poster={POSTER}
            loop
            preload="metadata"
            muted
            playsInline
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
        {/* the rings: the second layer, copied from the same frame, in the ground's colour */}
        <div className="absolute inset-0 isolate mix-blend-screen">
          <canvas
            ref={ringsRef}
            width={WIDTH}
            height={HEIGHT}
            className="block size-full bg-black"
          />
          <div
            className="absolute inset-0 mix-blend-multiply"
            style={{ backgroundColor: GROUND_COLOR }}
          />
        </div>
        {/* the white band on the drawing's edge (entrance only): the third layer, added on top */}
        <div
          ref={bandLayerRef}
          className="absolute inset-0 isolate mix-blend-screen supports-[mix-blend-mode:plus-lighter]:mix-blend-plus-lighter"
        >
          <canvas
            ref={bandRef}
            width={WIDTH}
            height={HEIGHT}
            className="block size-full bg-black"
          />
          <div
            className="absolute inset-0 mix-blend-multiply"
            style={{ backgroundColor: BAND_COLOR }}
          />
        </div>
      </div>
    </div>
  );
}
