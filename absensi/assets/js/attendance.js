(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const video = $('video');
  const message = $('message');
  const resultBox = $('result');
  const startButton = $('start');
  const scanButton = $('scan');

  if (!video || !message || !startButton || !scanButton) return;

  const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights';
  let stream = null;
  let modelsReady = false;
  let busy = false;
  let completedThisSession = false;
  let autoTimer = null;
  let lastAttempt = 0;

  function show(text, type = 'text-muted') {
    message.textContent = text;
    message.className = 'mt-3 ' + type;
  }

  function stopAutoScan() {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  async function loadModels() {
    startButton.disabled = true;
    scanButton.disabled = true;
    show('Memuat mesin pengenalan wajah. Mohon tunggu...', 'mt-3 text-muted');

    try {
      if (!window.faceapi) throw new Error('Library pengenalan wajah tidak berhasil dimuat.');
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);
      modelsReady = true;
      startButton.disabled = false;
      show('Model siap. Klik Aktifkan kamera untuk memulai absensi otomatis.', 'mt-3 text-success');
    } catch (error) {
      console.error('Gagal memuat model wajah:', error);
      show('Model wajah gagal dimuat. Periksa internet, lalu muat ulang halaman.', 'mt-3 text-danger');
      startButton.disabled = false;
    }
  }

  async function recognizeAndRecord() {
    if (busy || completedThisSession || !modelsReady || !stream || video.readyState < 2) return;
    const now = Date.now();
    if (now - lastAttempt < 1200) return;
    lastAttempt = now;
    busy = true;
    scanButton.disabled = true;

    try {
      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        show('Mencari wajah... Posisikan satu wajah di tengah kamera dengan pencahayaan cukup.', 'mt-3 text-muted');
        return;
      }

      show('Wajah terdeteksi. Memeriksa identitas dan mencatat absensi...', 'mt-3 text-primary');
      const formData = new FormData();
      formData.append('descriptor', JSON.stringify(Array.from(detection.descriptor)));
      formData.append('csrf', window.CSRF || '');

      const response = await fetch('../api/recognize-attendance.php', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
        headers: { 'Accept': 'application/json' }
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        show(data.message || 'Wajah belum dikenali. Pastikan wajah sudah didaftarkan.', 'mt-3 text-warning');
        return;
      }

      completedThisSession = true;
      stopAutoScan();
      show(data.message || 'Absensi berhasil dicatat.', 'mt-3 text-success');
      resultBox.innerHTML = '';
      const card = document.createElement('div');
      card.className = 'alert alert-success';
      const name = document.createElement('strong');
      name.textContent = data.nama || '-';
      const details = document.createElement('div');
      details.textContent = `NIS: ${data.nis || '-'} · Kelas: ${data.kelas || '-'} · ${data.aksi || ''} · ${data.jam || ''}`;
      card.append(name, document.createElement('br'), details);
      resultBox.appendChild(card);
      scanButton.disabled = true;
    } catch (error) {
      console.error('Kesalahan pengenalan wajah:', error);
      show('Gagal memproses wajah. Periksa koneksi internet/server dan coba lagi.', 'mt-3 text-danger');
    } finally {
      busy = false;
      if (!completedThisSession) scanButton.disabled = !modelsReady || !stream;
    }
  }

  startButton.addEventListener('click', async () => {
    if (!modelsReady) {
      show('Model wajah belum siap. Tunggu pemuatan model selesai.', 'mt-3 text-warning');
      return;
    }
    startButton.disabled = true;
    stopAutoScan();
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser tidak mendukung kamera. Gunakan HTTPS atau localhost.');
      }
      if (stream) stream.getTracks().forEach(track => track.stop());
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      video.srcObject = stream;
      await video.play();
      completedThisSession = false;
      lastAttempt = 0;
      resultBox.innerHTML = '';
      scanButton.disabled = false;
      show('Kamera aktif. Sistem sedang mengenali wajah secara otomatis...', 'mt-3 text-success');
      autoTimer = window.setInterval(recognizeAndRecord, 1500);
    } catch (error) {
      console.error('Kesalahan kamera:', error);
      show('Kamera tidak dapat diakses. Izinkan akses webcam dan gunakan HTTPS atau localhost.', 'mt-3 text-danger');
      if (stream) stream.getTracks().forEach(track => track.stop());
      stream = null;
    } finally {
      startButton.disabled = false;
    }
  });

  scanButton.addEventListener('click', recognizeAndRecord);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoScan();
    else if (stream && !completedThisSession && modelsReady && !autoTimer) {
      autoTimer = window.setInterval(recognizeAndRecord, 1500);
    }
  });

  window.addEventListener('beforeunload', () => {
    stopAutoScan();
    if (stream) stream.getTracks().forEach(track => track.stop());
  });

  loadModels();
})();
