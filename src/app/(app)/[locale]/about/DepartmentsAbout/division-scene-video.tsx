"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import type { Clip } from "./scene-stations";
import {
  ALL_CLIPS,
  StationSequencer,
  clipName,
  clipSeconds,
} from "./scene-stations";

/**
 * The divisions' scene on the site: recordings of the live drawing (division-scene-3d.tsx), so the car's
 * geometry isn't sent to visitors and can't be downloaded. Same clips, same order as the live drawing: the
 * entrance, then a camera move whenever the reader reaches another division (StationSequencer).
 *
 * Each frame holds three layers side by side (see narzedzia/nagranie-pionow/nagraj.js): the car and bright
 * lines in grey, the dim lines and points in grey, and (at half size) the white band on the drawing's edge,
 * already in colour. Grey keeps the thin lines sharp. Here each grey layer gets its colour (multiply) and the
 * three are added up: together the live drawing. The video shows the first layer; the others are copied from
 * the same frame onto canvases. A clip ends with the scene at rest and 0.4 s more of it (sharper as the
 * picture stands still); the move counts as done at its own length, so the next one can start at once.
 *
 * With motion turned off, or in a browser that can't play the clips (VP9), the scene stands still: a picture
 * of the division's station.
 */

// The crimson the live drawing shows: #af1d29 as three.js stores it (linear light), drawn without conversion.
const LINE_COLOR = "#6d0306";
// The dim lines' colour, as in division-scene-3d.tsx.
const DIM_COLOR = "#3a2a2b";
// One layer of the recordings, in px (the scene's frame on a 1440×900 Retina screen), and the band's place.
const LAYER = { width: 1416, height: 1480 };
const BAND = {
  x: 2 * LAYER.width,
  width: LAYER.width / 2,
  height: LAYER.height / 2,
};
const SOURCE = "/divisions";

export function DivisionSceneVideo({
  station,
  className,
}: {
  station: number;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videosRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLCanvasElement>(null);
  const bandRef = useRef<HTMLCanvasElement>(null);
  const stillRef = useRef<HTMLDivElement>(null);
  const sequencerRef = useRef<StationSequencer | null>(null);
  const stationRef = useRef(station);

  useEffect(() => {
    stationRef.current = station;
    sequencerRef.current?.setTarget(station);
  }, [station]);

  useEffect(() => {
    const root = rootRef.current;
    const box = videosRef.current;
    const dim = dimRef.current?.getContext("2d");
    const band = bandRef.current?.getContext("2d");
    const stillPicture = stillRef.current;
    if (
      root === null ||
      box === null ||
      dim == null ||
      band == null ||
      stillPicture === null
    ) {
      return;
    }
    const events = new AbortController();
    const { signal } = events;
    const videos = new Map<string, HTMLVideoElement>();
    for (const video of box.querySelectorAll("video")) {
      videos.set(video.dataset.clip ?? "", video);
    }
    const videoOf = (clip: Clip) => videos.get(clipName(clip));

    // the station standing still: motion turned off, or no clip plays here
    let still =
      globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      box.querySelector("video")?.canPlayType('video/webm; codecs="vp9"') ===
        "";
    const showStill = (at: number) => {
      stillPicture.style.backgroundImage = `url(${SOURCE}/still-${String(at)}.webp)`;
      stillPicture.hidden = false;
    };

    // copy the other two layers after every frame the shown video presents
    const copy = (video: HTMLVideoElement) => {
      dim.drawImage(
        video,
        LAYER.width,
        0,
        LAYER.width,
        LAYER.height,
        0,
        0,
        LAYER.width,
        LAYER.height,
      );
      band.drawImage(
        video,
        BAND.x,
        0,
        BAND.width,
        BAND.height,
        0,
        0,
        BAND.width,
        BAND.height,
      );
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
    const follow = (
      video: HTMLVideoElement,
      onFrame: (time: number) => void,
    ) => {
      stopFollowing();
      following = video;
      const currentTime = () => video.currentTime;
      const request = (callback: VideoFrameRequestCallback) =>
        "requestVideoFrameCallback" in video
          ? video.requestVideoFrameCallback(callback)
          : requestAnimationFrame((now) => {
              callback(now, {
                mediaTime: currentTime(),
              } as VideoFrameCallbackMetadata);
            });
      const step: VideoFrameRequestCallback = (_now, metadata) => {
        onFrame(metadata.mediaTime);
        frameRequest = request(step);
      };
      frameRequest = request(step);
    };

    // loads a clip ahead of its turn
    const prepare = (video: HTMLVideoElement | undefined) => {
      if (video === undefined || video.preload === "auto") {
        return;
      }
      video.preload = "auto";
      if (video.readyState === HTMLMediaElement.HAVE_NOTHING) {
        video.load();
      }
    };
    // the clips that may follow a station
    const prepareFrom = (from: number) => {
      for (const clip of ALL_CLIPS) {
        if (clip.from === from) {
          prepare(videoOf(clip));
        }
      }
    };

    let playing: { clip: Clip; video: HTMLVideoElement } | null = null;
    let front = 1;
    // tells the sequencer (made below) that the clip is done
    let ended: (() => void) | null = null;
    const finish = (video: HTMLVideoElement) => {
      if (playing?.video !== video) {
        return;
      }
      const { clip } = playing;
      playing = null;
      prepareFrom(clip.to);
      ended?.();
    };
    const standStill = (at: number) => {
      still = true;
      stopFollowing();
      for (const video of videos.values()) {
        video.pause();
      }
      showStill(at);
    };

    const sequencer = new StationSequencer((clip, offset) => {
      const video = videoOf(clip);
      if (still || video === undefined) {
        showStill(clip.to);
        queueMicrotask(() => {
          sequencer.ended();
        });
        return;
      }
      playing?.video.pause();
      playing = { clip, video };
      prepare(video);
      video.currentTime = offset;
      let shown = false;
      follow(video, (time) => {
        // in front once it has a frame to show: the previous clip's last frame stays until then
        if (!shown) {
          shown = true;
          front += 1;
          video.style.zIndex = String(front);
        }
        copy(video);
        if (time >= clipSeconds(clip) - 1 / 60) {
          finish(video);
        }
      });
      video.play().catch((error: unknown) => {
        // interrupted by the next clip
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        standStill(clip.to);
        finish(video);
      });
    });
    ended = () => {
      sequencer.ended();
    };
    sequencerRef.current = sequencer;
    sequencer.setTarget(stationRef.current);

    for (const video of videos.values()) {
      // a safety net: the move ends with the file if its own end went unseen
      video.addEventListener(
        "ended",
        () => {
          finish(video);
        },
        { signal },
      );
      video.addEventListener(
        "error",
        () => {
          if (playing?.video === video) {
            standStill(playing.clip.to);
            finish(video);
          }
        },
        { signal },
      );
    }

    // nearby (desktop only, the scene isn't shown on phones): load the entrance; on screen: play it
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !still) {
          prepare(videoOf({ from: null, to: stationRef.current }));
        }
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(root);
    const onScreen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          sequencer.start();
        }
      },
      { threshold: 0.3 },
    );
    onScreen.observe(root);

    return () => {
      events.abort();
      near.disconnect();
      onScreen.disconnect();
      sequencer.stop();
      sequencerRef.current = null;
      stopFollowing();
      for (const video of videos.values()) {
        video.pause();
      }
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        "[container-type:size] pointer-events-none overflow-hidden",
        className,
      )}
    >
      {/* the frame as recorded, as large as it fits, in the middle */}
      <div className="absolute top-1/2 left-1/2 isolate aspect-[1416/1480] w-[min(100cqw,calc(100cqh*1416/1480))] -translate-x-1/2 -translate-y-1/2">
        {/* the car and the bright lines: the videos' first layer, in crimson; the newest clip on top */}
        <div
          ref={videosRef}
          className="absolute inset-0 isolate overflow-hidden bg-black"
        >
          {ALL_CLIPS.map((clip) => (
            <video
              key={clipName(clip)}
              data-clip={clipName(clip)}
              className="absolute top-0 left-0 h-full w-[250%] max-w-none"
              src={`${SOURCE}/${clipName(clip)}.webm`}
              preload="none"
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
            />
          ))}
          <div
            className="absolute inset-0 z-[1000] mix-blend-multiply"
            style={{ backgroundColor: LINE_COLOR }}
          />
        </div>
        {/* the dim lines and points: the second layer, copied from the same frame, in their colour */}
        <div className="absolute inset-0 isolate mix-blend-screen">
          <canvas
            ref={dimRef}
            width={LAYER.width}
            height={LAYER.height}
            className="block size-full bg-black"
          />
          <div
            className="absolute inset-0 mix-blend-multiply"
            style={{ backgroundColor: DIM_COLOR }}
          />
        </div>
        {/* the white band: the third layer, already in colour, added on top */}
        <div className="absolute inset-0 mix-blend-screen supports-[mix-blend-mode:plus-lighter]:mix-blend-plus-lighter">
          <canvas
            ref={bandRef}
            width={BAND.width}
            height={BAND.height}
            className="block size-full bg-black"
          />
        </div>
        {/* the station standing still */}
        <div
          ref={stillRef}
          hidden
          className="absolute inset-0 bg-black bg-size-[100%_100%]"
        />
      </div>
    </div>
  );
}
