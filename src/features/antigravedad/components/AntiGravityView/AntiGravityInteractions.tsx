"use client";

import { useEffect } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics";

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
    const active = cards.find((card) => today >= (card.dataset.start ?? "") && today <= (card.dataset.end ?? ""));
    cards.forEach((card) => card.classList.remove("active"));

    if (active) {
      active.classList.add("active");
      const tier = active.querySelector(".price-top > span")?.textContent;
      const price = active.querySelector("strong")?.textContent?.trim();
      const status = root.querySelector("#price-status");
      if (status && tier && price) status.textContent = `Hoy está vigente: ${tier} · ${price}`;
    }

    const paymentModal = root.querySelector<HTMLElement>(".payment-modal");
    const paymentDialog = paymentModal?.querySelector<HTMLElement>(".payment-modal__dialog");
    const paymentTriggers = [...root.querySelectorAll<HTMLElement>(".payment-trigger")];
    const paymentCloseButtons = [...(paymentModal?.querySelectorAll<HTMLElement>("[data-payment-close]") ?? [])];
    const paymentTransferButton = paymentModal?.querySelector<HTMLButtonElement>("[data-payment-transfer]");
    const paymentBackButton = paymentModal?.querySelector<HTMLButtonElement>("[data-payment-back]");
    const paymentCardLink = paymentModal?.querySelector<HTMLAnchorElement>("[data-payment-card-link]");
    const copyTransferButtons = [...(paymentModal?.querySelectorAll<HTMLButtonElement>("[data-copy-transfer-detail]") ?? [])];
    const transferForm = paymentModal?.querySelector<HTMLFormElement>("[data-transfer-form]");
    const optionsView = paymentModal?.querySelector<HTMLElement>("[data-payment-view='options']");
    const transferView = paymentModal?.querySelector<HTMLElement>("[data-payment-view='transfer']");
    const currentCard = active ?? cards[0];
    const currentTier = currentCard?.querySelector(".price-top > span")?.textContent?.trim() ?? "Antigravedad";
    const currentPrice = currentCard?.querySelector("strong")?.textContent?.trim() ?? "$0";
    const paymentAnalyticsData = () => ({
      payment_stage: currentTier,
      payment_amount: currentPrice.replace(/[^0-9]/g, ""),
    });
    let lastFocusedElement: HTMLElement | null = null;

    const setPaymentView = (view: "options" | "transfer") => {
      if (!optionsView || !transferView) return;
      optionsView.hidden = view !== "options";
      transferView.hidden = view !== "transfer";
    };
    const closePaymentModal = () => {
      if (!paymentModal) return;
      paymentModal.hidden = true;
      paymentModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("payment-open");
      lastFocusedElement?.focus({ preventScroll: true });
    };
    const openPaymentModal = (trigger: HTMLElement) => {
      if (!paymentModal) return;
      lastFocusedElement = trigger;
      paymentModal.hidden = false;
      paymentModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("payment-open");
      setPaymentView("options");
      trackAnalyticsEvent("payment_modal_opened", {
        ...paymentAnalyticsData(),
        cta_location: trigger.dataset.analyticsLocation ?? "unknown",
      });
      paymentDialog?.focus({ preventScroll: true });
    };
    const onPaymentTrigger = (event: Event) => {
      event.preventDefault();
      openPaymentModal(event.currentTarget as HTMLElement);
    };
    const onPaymentKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && paymentModal && !paymentModal.hidden) closePaymentModal();
    };
    const participantInput = transferForm?.elements.namedItem("participant") as HTMLInputElement | null;
    const updateTransferConcept = () => {
      if (conceptElement) {
        conceptElement.textContent = `${participantInput?.value.trim() || "Nombre de tu dekidser o dekidsers"} + Antigravedad Dic`;
      }
    };
    const onTransferSubmit = (event: SubmitEvent) => {
      event.preventDefault();
      if (!transferForm) return;
      const formData = new FormData(transferForm);
      const tutor = String(formData.get("tutor") ?? "").trim();
      const participant = String(formData.get("participant") ?? "").trim();
      const age = String(formData.get("age") ?? "").trim();
      const concept = `${participant} + Antigravedad Dic`;
      const message = [
        "Hola, Dekids. Ya realicé una transferencia para Antigravedad.",
        "",
        `Etapa: ${currentTier}`,
        `Monto: ${currentPrice} MXN`,
        `Concepto: ${concept}`,
        "",
        `Tutor: ${tutor}`,
        `Dekidser(es): ${participant}`,
        `Edad(es): ${age}`,
        "",
        "Adjunto mi comprobante de pago para validar su lugar.",
      ].join("\n");
      trackAnalyticsEvent("transfer_whatsapp_opened", paymentAnalyticsData());
      window.open(`https://wa.me/5215635641413?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    };
    const onCardPayment = () => {
      trackAnalyticsEvent("payment_method_selected", { ...paymentAnalyticsData(), payment_method: "card" });
      trackAnalyticsEvent("mercadopago_opened", paymentAnalyticsData());
      closePaymentModal();
    };
    const onShowTransfer = () => {
      trackAnalyticsEvent("payment_method_selected", { ...paymentAnalyticsData(), payment_method: "transfer" });
      setPaymentView("transfer");
    };
    const onShowOptions = () => setPaymentView("options");
    const onCopyTransferDetail = async (event: Event) => {
      const button = event.currentTarget as HTMLButtonElement;
      const value = button.parentElement?.querySelector("span")?.textContent?.trim();
      if (!value) return;
      const field = button.closest("div")?.querySelector("dt")?.textContent?.trim().toLowerCase() ?? "unknown";

      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const helper = document.createElement("textarea");
        helper.value = value;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.append(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }

      const originalLabel = button.textContent;
      button.textContent = "Copiado";
      button.classList.add("is-copied");
      trackAnalyticsEvent("transfer_detail_copied", { ...paymentAnalyticsData(), field });
      window.setTimeout(() => {
        button.textContent = originalLabel;
        button.classList.remove("is-copied");
      }, 1800);
    };

    paymentModal?.querySelectorAll<HTMLElement>("[data-payment-tier]").forEach((element) => { element.textContent = currentTier; });
    paymentModal?.querySelectorAll<HTMLElement>("[data-payment-price]").forEach((element) => { element.textContent = currentPrice; });
    const conceptElement = paymentModal?.querySelector<HTMLElement>("[data-transfer-concept]");
    updateTransferConcept();
    paymentTriggers.forEach((trigger) => trigger.addEventListener("click", onPaymentTrigger));
    paymentCloseButtons.forEach((button) => button.addEventListener("click", closePaymentModal));
    paymentTransferButton?.addEventListener("click", onShowTransfer);
    paymentBackButton?.addEventListener("click", onShowOptions);
    paymentCardLink?.addEventListener("click", onCardPayment);
    copyTransferButtons.forEach((button) => button.addEventListener("click", onCopyTransferDetail));
    transferForm?.addEventListener("submit", onTransferSubmit);
    participantInput?.addEventListener("input", updateTransferConcept);
    document.addEventListener("keydown", onPaymentKeyDown);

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
      paymentTriggers.forEach((trigger) => trigger.removeEventListener("click", onPaymentTrigger));
      paymentCloseButtons.forEach((button) => button.removeEventListener("click", closePaymentModal));
      paymentTransferButton?.removeEventListener("click", onShowTransfer);
      paymentBackButton?.removeEventListener("click", onShowOptions);
      paymentCardLink?.removeEventListener("click", onCardPayment);
      copyTransferButtons.forEach((button) => button.removeEventListener("click", onCopyTransferDetail));
      transferForm?.removeEventListener("submit", onTransferSubmit);
      participantInput?.removeEventListener("input", updateTransferConcept);
      document.removeEventListener("keydown", onPaymentKeyDown);
      document.body.classList.remove("payment-open");
      videoCleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}
