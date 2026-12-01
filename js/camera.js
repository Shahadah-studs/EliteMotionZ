const EliteCamera = (() => {
  let stream = null;

  async function start(videoEl, promptEl) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "environment" },
        audio: false
      });
      videoEl.srcObject = stream;
      promptEl.classList.add("hidden");
      return true;
    } catch (err) {
      promptEl.classList.remove("hidden");
      return false;
    }
  }

  function snapFrame(videoEl, canvasEl, frameNumber) {
    const ctx = canvasEl.getContext("2d");

    if (stream && videoEl.videoWidth > 0) {
      canvasEl.width = videoEl.videoWidth;
      canvasEl.height = videoEl.videoHeight;
      ctx.drawImage(videoEl, 0, 0);
    } else {
      canvasEl.width = 1280;
      canvasEl.height = 720;
      ctx.fillStyle = "#141824";
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = "#8b5cf6";
      ctx.font = "bold 48px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Frame #${frameNumber}`, 640, 360);
    }

    return canvasEl.toDataURL("image/jpeg", 0.85);
  }

  return { start, snapFrame };
})();
