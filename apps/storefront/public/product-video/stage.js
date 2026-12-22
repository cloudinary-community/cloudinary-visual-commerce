/**
 * The player replaces its lazy placeholder on activation. Keep the independent
 * still visible until the real video has sent a frame to the compositor.
 * @param {HTMLElement} stage
 * @param {Element} status
 * @param {() => void} markPlay
 * @param {AbortSignal} [signal]
 */
export function keepPosterUntilPlayback(stage, status, markPlay, signal) {
  let moveFocus = false;
  let waitingForFrame = false;

  function showStartingState() {
    if (stage.dataset.videoState === "playing" || stage.dataset.videoState === "starting") return;
    stage.dataset.videoState = "starting";
    status.textContent = "Loading video…";
  }

  stage.addEventListener("click", (event) => {
    const control = event.target instanceof Element && event.target.closest(".vjs-big-play-button, .vjs-play-control, .cld-lazy-player video");
    if (!control) return;
    markPlay();
    if (stage.dataset.videoState === "playing") return;
    moveFocus = event.detail === 0 && document.activeElement === control;
    showStartingState();
  }, { capture: true, signal });

  stage.addEventListener("play", () => {
    markPlay();
    showStartingState();
  }, { capture: true, signal });

  stage.addEventListener("playing", (event) => {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement)) return;
    if (stage.dataset.videoState === "playing") {
      status.textContent = "Video is playing. English captions describe the visuals.";
      return;
    }
    if (waitingForFrame) return;
    waitingForFrame = true;

    function revealVideo() {
      if (stage.dataset.videoState !== "starting") return;
      stage.dataset.videoState = "playing";
      status.textContent = "Video is playing. English captions describe the visuals.";
      if (moveFocus && document.activeElement === document.body) {
        stage.querySelector(".vjs-play-control")?.focus({ preventScroll: true });
      }
    }

    if (typeof video.requestVideoFrameCallback === "function") video.requestVideoFrameCallback(revealVideo);
    else requestAnimationFrame(revealVideo);
  }, { capture: true, signal });

  stage.addEventListener("pause", (event) => {
    if (!(event.target instanceof HTMLVideoElement) || stage.dataset.videoState !== "playing") return;
    status.textContent = event.target.ended ? "Video ended. Press Play to watch again." : "Video paused. Press Play to resume.";
  }, { capture: true, signal });

  stage.addEventListener("error", (event) => {
    if (!(event.target instanceof HTMLVideoElement) || !event.target.error) return;
    waitingForFrame = false;
    stage.dataset.videoState = "error";
    status.textContent = "The video could not play. Try the direct MP4 below.";
  }, { capture: true, signal });
}
