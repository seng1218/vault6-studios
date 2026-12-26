"use client";

import React from "react";
import { shelfScale, ToySpot } from "@/components/bts-shelf";
import type { Box } from "@/lib/box";
import type { BtsKind } from "@/lib/bts";
import { cutWith } from "@/lib/cutout";
import "../bts/bts.css";

const LONG_SIDE = 1400, TALL = 900;
/** Cloudflare's own background remover, part of its picture resizing for this site. The first 5,000 pictures a month are free. */
const outline = (photo: string, width: number) => `/cdn-cgi/image/width=${width},segment=foreground,format=png${photo}`;
/** It is sometimes still waking up, and it remembers a failed answer, so each try asks for a slightly different size */
const WIDTHS = [1000, 996, 992], PAUSE = 2500, PATIENCE = 40_000;

async function open(url: string): Promise<ImageBitmap | null> {
  const res = await fetch(url, { signal: AbortSignal.timeout(PATIENCE) }).catch(() => null);
  if (!res?.ok || !res.headers.get("content-type")?.startsWith("image/")) return null;
  return createImageBitmap(await res.blob()).catch(() => null);
}

function pixels(picture: CanvasImageSource, w: number, h: number): Uint8ClampedArray {
  const paper = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d", { willReadFrequently: true })!;
  paper.imageSmoothingQuality = "high";
  paper.drawImage(picture, 0, 0, w, h);
  return paper.getImageData(0, 0, w, h).data;
}

async function save(blob: Blob): Promise<string> {
  const body = new FormData();
  body.append("files", new File([blob], blob.type === "image/webp" ? "cut.webp" : "cut.png", { type: blob.type }));
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { urls?: string[]; error?: string };
  if (!res.ok || !data.urls?.[0]) throw new Error(data.error ?? "The cut-out could not be saved. Please try again.");
  return data.urls[0];
}

/** Cuts the toy out of one of the listing's photos and stores the picture. Throws a message for the shop. */
export async function cutOut(url: string): Promise<Box> {
  const photo = await open(url);
  if (!photo) throw new Error("This photo could not be opened. Try another one.");
  let mask: ImageBitmap | null = null;
  for (const [i, width] of WIDTHS.entries()) {
    if (i > 0) await new Promise((next) => setTimeout(next, PAUSE));
    if ((mask = await open(outline(url, width)))) break;
  }
  if (!mask) throw new Error("The background remover is busy. Wait a minute and try again.");
  const scale = Math.min(1, LONG_SIDE / Math.max(photo.width, photo.height));
  const w = Math.round(photo.width * scale), h = Math.round(photo.height * scale);
  const sameShape = Math.abs(photo.width / photo.height / (mask.width / mask.height) - 1) < 0.02;
  const cut = sameShape ? cutWith(pixels(photo, w, h), pixels(mask, w, h), w, h) : null;
  photo.close();
  mask.close();
  if (!cut) throw new Error("No clear item was found in this photo. Try one with a plain wall behind it.");

  const whole = document.createElement("canvas");
  whole.width = cut.w;
  whole.height = cut.h;
  whole.getContext("2d")!.putImageData(new ImageData(cut.data, cut.w, cut.h), 0, 0);
  const fit = Math.min(1, TALL / Math.max(cut.w, cut.h));
  const to = document.createElement("canvas");
  to.width = Math.max(10, Math.round(cut.w * fit));
  to.height = Math.max(10, Math.round(cut.h * fit));
  const paper = to.getContext("2d")!;
  paper.imageSmoothingQuality = "high";
  paper.drawImage(whole, 0, 0, to.width, to.height);
  // Safari cannot make webp pictures and answers with png, which keeps the background see-through too
  const blob = await new Promise<Blob | null>((done) => to.toBlob(done, "image/webp", 0.88));
  if (!blob) throw new Error("The cut-out could not be made. Try another photo.");
  return { src: await save(blob), w: to.width, h: to.height, cut: true };
}

/** The item as it stands on the BTS page */
export function ToyPreview({ kind, cut, photo, cm }: { kind: BtsKind; cut: Box | null; photo?: string; cm: number | null }) {
  const toy = { name: "", bts: kind, cut, cm, photos: photo ? [photo] : [], sold: false };
  return <div className="bts toy-preview" style={shelfScale([toy])} aria-hidden="true"><ToySpot toy={toy} /><div className="shelf-edge" /></div>;
}
