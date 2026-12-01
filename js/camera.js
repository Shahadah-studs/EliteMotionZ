const EliteCamera = (() => {
  let stream = null;
  let currentDeviceId = "";

  function stopCurrentStream() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
  }

  async function populateDevices(selectEl) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = devices.filter((d) => d.kind === "videoinput");

    selectEl.innerHTML = "";
    if (videoInputs.length === 0) {
      selectEl.innerHTML = `<option value="">No Camera Found</option>`;
      return;
    }

    videoInputs.forEach((device, idx) => {
      const option = document.createElement("option");
      option.value = device.deviceId;
      option.textContent = device.label || `Camera ${idx + 1}`;
      if (device.deviceId === currentDeviceId) {
        option.selected = true;
      }
      selectEl.appendChild(option);
    });
  }

  async function start(videoEl, promptEl, selectEl, deviceId = "") {
    stopCurrentStream();

    const constraints = {
      video: deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
        : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "environment" },
      audio: false
    };

    try {
      stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoEl.srcObject = stream;
      promptEl.classList.add("hidden");

      const videoTracks = stream.getVideoTracks();
      if (videoTracks.length > 0 && videoTracks[0].getSettings().deviceId) {
        currentDeviceId = videoTracks[0].getSettings().deviceId;
      }

      if (selectEl) {
        await populateDevices(selectEl);
      }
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

  return { start, snapFrame, populateDevices };
})();
