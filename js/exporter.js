const EliteExporter = (() => {
  async function exportWebM(film, fps, onStatusChange) {
    if (!film.frames || film.frames.length === 0) {
      alert("Capture at least one frame before exporting!");
      return;
    }

    onStatusChange(true);

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 1280;
    exportCanvas.height = 720;
    const ctx = exportCanvas.getContext("2d");

    const streamOut = exportCanvas.captureStream(fps);
    const recorder = new MediaRecorder(streamOut, { mimeType: "video/webm" });
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(film.title || "EliteMotionZ").replace(/\s+/g, "_")}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      onStatusChange(false);
    };

    recorder.start();

    for (const frameSrc of film.frames) {
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, 1280, 720);
          setTimeout(resolve, 1000 / fps);
        };
        img.src = frameSrc;
      });
    }

    recorder.stop();
  }

  return { exportWebM };
})();
