"use client";

import { useEffect } from "react";

export function AntiGravityInteractions() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".antiGravity");
    if (!root) return;

    const cards = [...root.querySelectorAll<HTMLElement>(".price-card")];
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Mexico_City",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const active = cards.find((card) => card.dataset.active === "true")
      ?? cards.find((card) => today >= (card.dataset.start ?? "") && today <= (card.dataset.end ?? ""));

    if (active) {
      active.classList.add("active");
      const tier = active.querySelector(".price-top > span")?.textContent;
      const price = active.querySelector("strong")?.textContent?.trim();
      const status = root.querySelector("#price-status");
      if (status && tier && price) status.textContent = `Hoy está vigente: ${tier} · ${price}`;
    }

    const videoCleanups = [...root.querySelectorAll<HTMLElement>(".video-host-stage")].flatMap((host) => {
      const video = host.querySelector<HTMLVideoElement>("video");
      const play = host.querySelector<HTMLButtonElement>(".video-card-play");
      const close = host.querySelector<HTMLButtonElement>(".video-modal-close");
      if (!video || !play || !close) return [];

      let hostPlaceholder: Comment | null = null;
      let modalLayer: HTMLDivElement | null = null;

      const restoreHost = () => {
        if (hostPlaceholder?.parentNode) hostPlaceholder.replaceWith(host);
        modalLayer?.remove();
        hostPlaceholder = null;
        modalLayer = null;
      };

      const closeVideo = (advance = false) => {
        video.pause();
        video.controls = false;
        video.currentTime = 0;
        video.load();
        host.classList.remove("is-expanded");
        restoreHost();
        root.classList.remove("video-open");
        play.focus({ preventScroll: true });
        if (advance) {
          root.querySelector(host.dataset.nextSection ?? "#ideas")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      video.load();
      const openVideo = () => {
        hostPlaceholder = document.createComment("anti-gravedad-video-placeholder");
        host.parentNode?.insertBefore(hostPlaceholder, host);
        modalLayer = document.createElement("div");
        modalLayer.className = "antiGravity antiGravityModal";
        Object.assign(modalLayer.style, {
          position: "fixed",
          inset: "0",
          zIndex: "2147483647",
          background: "#110023",
        });
        modalLayer.append(host);
        document.body.append(modalLayer);
        host.classList.add("is-expanded");
        root.classList.add("video-open");
        video.controls = true;
        void video.play().catch(() => undefined);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && host.classList.contains("is-expanded")) closeVideo();
      };
      const onClose = () => closeVideo();
      const onVideoEnded = () => closeVideo(true);

      play.addEventListener("click", openVideo);
      close.addEventListener("click", onClose);
      video.addEventListener("ended", onVideoEnded);
      document.addEventListener("keydown", onKeyDown);

      return [() => {
        restoreHost();
        play.removeEventListener("click", openVideo);
        close.removeEventListener("click", onClose);
        video.removeEventListener("ended", onVideoEnded);
        document.removeEventListener("keydown", onKeyDown);
      }];
    });

    return () => {
      videoCleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}
