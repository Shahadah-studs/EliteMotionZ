document.addEventListener("DOMContentLoaded", async () => {
  const cameraFeed = document.getElementById("cameraFeed");
  const cameraPrompt = document.getElementById("cameraPrompt");
  const btnStartCamera = document.getElementById("btnStartCamera");
  const cameraSelect = document.getElementById("cameraSelect");
  const onionSkinOverlay = document.getElementById("onionSkinOverlay");
  const captureCanvas = document.getElementById("captureCanvas");
  const gridOverlay = document.getElementById("gridOverlay");

  const projectTitleInput = document.getElementById("projectTitleInput");
  const saveStatus = document.getElementById("saveStatus");

  const btnCapture = document.getElementById("btnCapture");
  const btnPlayPause = document.getElementById("btnPlayPause");
  const btnLiveMode = document.getElementById("btnLiveMode");

  const fpsSlider = document.getElementById("fpsSlider");
  const fpsValue = document.getElementById("fpsValue");
  const onionSlider = document.getElementById("onionSlider");
  const onionValue = document.getElementById("onionValue");
  const btnToggleGrid = document.getElementById("btnToggleGrid");
  const imageUploader = document.getElementById("imageUploader");

  const btnDuplicateFrame = document.getElementById("btnDuplicateFrame");
  const btnDeleteFrame = document.getElementById("btnDeleteFrame");

  const btnProjects = document.getElementById("btnProjects");
  const btnNewProject = document.getElementById("btnNewProject");
  const btnExport = document.getElementById("btnExport");
  const projectsModal = document.getElementById("projectsModal");
  const btnCloseModal = document.getElementById("btnCloseModal");
  const projectsList = document.getElementById("projectsList");

  let currentFilm = {
    id: "film_" + Date.now(),
    title: "Untitled Film",
    fps: 12,
    frames: [],
    updatedAt: Date.now()
  };

  async function persistFilm() {
    saveStatus.textContent = "Saving...";
    currentFilm.title = projectTitleInput.value.trim() || "Untitled Film";
    currentFilm.fps = parseInt(fpsSlider.value, 10);
    await EliteDB.saveFilm(currentFilm);
    saveStatus.textContent = "Saved to DB";
  }

  function loadFilmIntoStudio(film) {
    EliteTimeline.stopPlayback();
    currentFilm = film;
    projectTitleInput.value = film.title;
    fpsSlider.value = film.fps || 12;
    fpsValue.textContent = fpsSlider.value;
    EliteTimeline.setSelectedIndex(film.frames.length - 1);
    EliteTimeline.switchToLiveMode(film.frames);
    EliteTimeline.render(currentFilm, persistFilm);
  }

  async function initApp() {
    const existingFilms = await EliteDB.getAllFilms();
    if (existingFilms.length > 0) {
      loadFilmIntoStudio(existingFilms[0]);
    } else {
      await persistFilm();
      EliteTimeline.render(currentFilm, persistFilm);
    }
    await EliteCamera.start(cameraFeed, cameraPrompt, cameraSelect);
  }

  btnStartCamera.addEventListener("click", () => {
    EliteCamera.start(cameraFeed, cameraPrompt, cameraSelect, cameraSelect.value);
  });

  cameraSelect.addEventListener("change", () => {
    EliteTimeline.switchToLiveMode(currentFilm.frames);
    EliteCamera.start(cameraFeed, cameraPrompt, cameraSelect, cameraSelect.value);
  });

  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener("devicechange", () => {
      EliteCamera.populateDevices(cameraSelect);
    });
  }

  async function captureFrame() {
    if (EliteTimeline.getIsPlaying()) {
      EliteTimeline.switchToLiveMode(currentFilm.frames);
    }

    const dataUrl = EliteCamera.snapFrame(
      cameraFeed,
      captureCanvas,
      currentFilm.frames.length + 1
    );

    const sel = EliteTimeline.getSelectedIndex();
    const insertPos = sel >= 0 ? sel + 1 : currentFilm.frames.length;
    currentFilm.frames.splice(insertPos, 0, dataUrl);
    EliteTimeline.setSelectedIndex(insertPos);

    EliteTimeline.render(currentFilm, persistFilm);
    await persistFilm();
  }

  btnCapture.addEventListener("click", captureFrame);

  imageUploader.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    for (const file of files) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      currentFilm.frames.push(dataUrl);
    }

    EliteTimeline.setSelectedIndex(currentFilm.frames.length - 1);
    EliteTimeline.render(currentFilm, persistFilm);
    await persistFilm();
    imageUploader.value = "";
  });

  onionSlider.addEventListener("input", () => {
    onionValue.textContent = `${onionSlider.value}%`;
    onionSkinOverlay.style.opacity = onionSlider.value / 100;
  });

  fpsSlider.addEventListener("input", async () => {
    fpsValue.textContent = fpsSlider.value;
    if (EliteTimeline.getIsPlaying()) {
      EliteTimeline.stopPlayback();
      EliteTimeline.startPlayback(currentFilm.frames);
    }
    await persistFilm();
  });

  btnToggleGrid.addEventListener("click", () => {
    gridOverlay.classList.toggle("hidden");
    btnToggleGrid.classList.toggle("active");
  });

  btnPlayPause.addEventListener("click", () => {
    if (EliteTimeline.getIsPlaying()) {
      EliteTimeline.stopPlayback();
    } else {
      EliteTimeline.startPlayback(currentFilm.frames);
    }
  });

  btnLiveMode.addEventListener("click", () => {
    EliteTimeline.switchToLiveMode(currentFilm.frames);
  });

  btnDuplicateFrame.addEventListener("click", async () => {
    const sel = EliteTimeline.getSelectedIndex();
    if (sel < 0) return;
    currentFilm.frames.splice(sel + 1, 0, currentFilm.frames[sel]);
    EliteTimeline.setSelectedIndex(sel + 1);
    EliteTimeline.render(currentFilm, persistFilm);
    await persistFilm();
  });

  btnDeleteFrame.addEventListener("click", async () => {
    const sel = EliteTimeline.getSelectedIndex();
    if (sel < 0) return;
    currentFilm.frames.splice(sel, 1);
    EliteTimeline.setSelectedIndex(Math.min(sel, currentFilm.frames.length - 1));
    EliteTimeline.render(currentFilm, persistFilm);
    await persistFilm();
  });

  projectTitleInput.addEventListener("change", persistFilm);

  btnNewProject.addEventListener("click", async () => {
    currentFilm = {
      id: "film_" + Date.now(),
      title: "Untitled Film",
      fps: 12,
      frames: [],
      updatedAt: Date.now()
    };
    loadFilmIntoStudio(currentFilm);
    await persistFilm();
  });

  btnProjects.addEventListener("click", async () => {
    const films = await EliteDB.getAllFilms();
    projectsList.innerHTML = "";

    if (films.length === 0) {
      projectsList.innerHTML = `<p style="color:var(--text-muted)">No saved films found.</p>`;
    } else {
      films.forEach((f) => {
        const item = document.createElement("div");
        item.className = "project-item";
        const dateStr = new Date(f.updatedAt).toLocaleString();
        item.innerHTML = `
          <div class="project-meta">
            <h3>${f.title}</h3>
            <p>${f.frames.length} frames • ${f.fps} FPS • ${dateStr}</p>
          </div>
          <div class="project-item-actions">
            <button class="btn btn-small btn-primary open-btn">Open</button>
            <button class="btn btn-small btn-danger del-btn">Delete</button>
          </div>
        `;
        item.querySelector(".open-btn").addEventListener("click", () => {
          loadFilmIntoStudio(f);
          projectsModal.classList.add("hidden");
        });
        item.querySelector(".del-btn").addEventListener("click", async () => {
          await EliteDB.deleteFilm(f.id);
          item.remove();
        });
        projectsList.appendChild(item);
      });
    }

    projectsModal.classList.remove("hidden");
  });

  btnCloseModal.addEventListener("click", () => projectsModal.classList.add("hidden"));

  btnExport.addEventListener("click", () => {
    const fps = parseInt(fpsSlider.value, 10);
    EliteExporter.exportWebM(currentFilm, fps, (isRendering) => {
      btnExport.disabled = isRendering;
      btnExport.querySelector("span").textContent = isRendering ? "Rendering..." : "Export";
    });
  });

  document.addEventListener("keydown", (e) => {
    if (document.activeElement === projectTitleInput) return;
    if (e.code === "Space") {
      e.preventDefault();
      btnPlayPause.click();
    } else if (e.code === "Enter") {
      e.preventDefault();
      captureFrame();
    }
  });

  initApp();
});
