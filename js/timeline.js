const EliteTimeline = (() => {
  let isPlaying = false;
  let playTimer = null;
  let playIndex = 0;
  let selectedFrameIndex = -1;
  let dragStartIndex = -1;

  const els = {
    timelineTrack: () => document.getElementById("timelineTrack"),
    frameCounter: () => document.getElementById("frameCounter"),
    btnDuplicate: () => document.getElementById("btnDuplicateFrame"),
    btnDelete: () => document.getElementById("btnDeleteFrame"),
    onionOverlay: () => document.getElementById("onionSkinOverlay"),
    onionSlider: () => document.getElementById("onionSlider"),
    playbackCanvas: () => document.getElementById("playbackCanvas"),
    iconPlay: () => document.getElementById("iconPlay"),
    iconPause: () => document.getElementById("iconPause"),
    btnLiveMode: () => document.getElementById("btnLiveMode"),
    modeBadge: () => document.getElementById("modeBadge"),
    fpsSlider: () => document.getElementById("fpsSlider")
  };

  function getSelectedIndex() {
    return selectedFrameIndex;
  }

  function setSelectedIndex(idx) {
    selectedFrameIndex = idx;
  }

  function getIsPlaying() {
    return isPlaying;
  }

  function updateOnionSkin(frames) {
    const overlay = els.onionOverlay();
    if (!frames || frames.length === 0 || isPlaying) {
      overlay.classList.add("hidden");
      return;
    }
    const refIndex = selectedFrameIndex >= 0 ? selectedFrameIndex : frames.length - 1;
    overlay.src = frames[refIndex];
    overlay.style.opacity = els.onionSlider().value / 100;
    overlay.classList.remove("hidden");
  }

  function highlightPlayingFrame(idx) {
    const cards = els.timelineTrack().querySelectorAll(".frame-card");
    cards.forEach((c, i) => c.classList.toggle("selected", i === idx));
  }

  function render(film, onSave) {
    const frames = film.frames;
    els.frameCounter().textContent = `${frames.length} Frame${frames.length === 1 ? "" : "s"}`;
    els.btnDuplicate().disabled = selectedFrameIndex < 0;
    els.btnDelete().disabled = selectedFrameIndex < 0;

    const track = els.timelineTrack();
    if (frames.length === 0) {
      track.innerHTML = `<div class="empty-timeline">No frames captured yet. Hit the red shutter button to snap your first frame!</div>`;
      els.onionOverlay().classList.add("hidden");
      return;
    }

    track.innerHTML = "";
    frames.forEach((src, idx) => {
      const card = document.createElement("div");
      card.className = "frame-card" + (idx === selectedFrameIndex ? " selected" : "");
      card.draggable = true;
      card.innerHTML = `<img src="${src}" alt="Frame ${idx + 1}" /><span class="frame-num">#${idx + 1}</span>`;

      card.addEventListener("click", () => {
        selectedFrameIndex = idx;
        render(film, onSave);
        if (!isPlaying) updateOnionSkin(frames);
        else playIndex = idx;
      });

      card.addEventListener("dragstart", () => {
        dragStartIndex = idx;
        card.classList.add("dragging");
      });

      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
      });

      card.addEventListener("dragover", (e) => e.preventDefault());

      card.addEventListener("drop", async (e) => {
        e.preventDefault();
        if (dragStartIndex < 0 || dragStartIndex === idx) return;
        const [movedFrame] = frames.splice(dragStartIndex, 1);
        frames.splice(idx, 0, movedFrame);
        selectedFrameIndex = idx;
        render(film, onSave);
        if (onSave) await onSave();
      });

      track.appendChild(card);
    });

    updateOnionSkin(frames);
  }

  function startPlayback(frames) {
    if (!frames || frames.length === 0) return;
    isPlaying = true;
    els.iconPlay().classList.add("hidden");
    els.iconPause().classList.remove("hidden");
    els.btnLiveMode().classList.remove("active");
    els.onionOverlay().classList.add("hidden");

    const canvas = els.playbackCanvas();
    canvas.classList.remove("hidden");
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");

    const badge = els.modeBadge();
    badge.textContent = "▶ PLAYING";
    badge.classList.remove("live");

    const renderNext = () => {
      if (!isPlaying) return;
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = frames[playIndex];
      highlightPlayingFrame(playIndex);
      playIndex = (playIndex + 1) % frames.length;
    };

    renderNext();
    const fps = parseInt(els.fpsSlider().value, 10);
    playTimer = setInterval(renderNext, 1000 / fps);
  }

  function stopPlayback() {
    isPlaying = false;
    clearInterval(playTimer);
    els.iconPlay().classList.remove("hidden");
    els.iconPause().classList.add("hidden");
  }

  function switchToLiveMode(frames) {
    stopPlayback();
    playIndex = 0;
    els.playbackCanvas().classList.add("hidden");
    els.btnLiveMode().classList.add("active");

    const badge = els.modeBadge();
    badge.textContent = "● LIVE VIEW";
    badge.classList.add("live");

    updateOnionSkin(frames);
  }

  return {
    getSelectedIndex,
    setSelectedIndex,
    getIsPlaying,
    updateOnionSkin,
    render,
    startPlayback,
    stopPlayback,
    switchToLiveMode
  };
})();
