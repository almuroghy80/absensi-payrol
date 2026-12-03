(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const video = $('video');
  const message = $('message');
  const startButton = $('start');
  const captureButton = $('capture');
  const studentSelect = $('student');

  let stream = null;
  let modelsReady = false;
  let busy = false;

  const modelsUrl = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';

  function show(text, type) {
    message.textContent = text;
    message.className = 'small mt-3 ' + (type || 'text-muted');
  }

  async function loadModels() {
    startButton.disabled = true;
    captureButton.disabled = true;

    try {
      if (!window.faceapi) {
        throw new Error('Library Face API belum tersedia');
      }

      show('Memuat model pengenalan wajah. Mohon tunggu...', 'text-muted');
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(modelsUrl),
        faceapi.nets.faceLandmark68Net.loadFromUri(modelsUrl),
        faceapi.nets.faceRecognitionNet.loadFromUri(modelsUrl)
      ]);

      modelsReady = true;
      startButton.disabled = false;
      show('Model siap. Silakan aktifkan kamera.', 'text-success');
    } catch (error) {
      console.error('Face model error:', error);
      show('Gagal memuat model wajah. Periksa koneksi internet, lalu muat ulang halaman.', 'text-danger');
      startButton.disabled = false;
    }
  }

  startButton.addEventListener('click', async function () {
    if (!modelsReady) {
      show('Model wajah belum siap. Tunggu hingga proses pemuatan selesai.', 'text-warning');
      return;
    }

    startButton.disabled = true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser tidak mendukung akses kamera atau halaman bukan HTTPS/localhost');
      }

      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });

      video.srcObject = stream;
      await video.play();

      captureButton.disabled = false;
      show('Kamera aktif. Pilih siswa, posisikan satu wajah di tengah, lalu tekan Daftarkan wajah.', 'text-success');
    } catch (error) {
      console.error('Camera error:', error);
      show('Kamera tidak dapat diakses. Izinkan akses webcam dan gunakan localhost atau HTTPS.', 'text-danger');
    } finally {
      startButton.disabled = false;
    }
  });

  captureButton.addEventListener('click', async function () {
    if (busy) return;

    const studentId = studentSelect.value;
    if (!studentId) {
      show('Pilih siswa terlebih dahulu.', 'text-warning');
      return;
    }

    if (!modelsReady || !stream || video.readyState < 2) {
      show('Pastikan model siap dan kamera sudah aktif.', 'text-warning');
      return;
    }

    busy = true;
    captureButton.disabled = true;

    try {
      show('Mendeteksi wajah. Mohon jangan bergerak...', 'text-muted');

      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        show('Wajah tidak terdeteksi. Hadapkan wajah ke kamera dan coba lagi.', 'text-warning');
        return;
      }

      const csrfToken = window.CSRF || '';
      if (!csrfToken) {
        throw new Error('Token keamanan tidak ditemukan. Muat ulang halaman.');
      }

      const formData = new FormData();
      formData.append('siswa_id', studentId);
      formData.append('descriptor', JSON.stringify(Array.from(detection.descriptor)));
      formData.append('csrf', csrfToken);

      show('Menyimpan data wajah...', 'text-muted');

      const response = await fetch('../api/register-face.php', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin'
      });

      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.message || 'Data wajah gagal disimpan.');
      }

      show(result.message || 'Registrasi wajah berhasil disimpan.', 'text-success');
    } catch (error) {
      console.error('Face registration error:', error);
      show(error.message || 'Terjadi kesalahan saat menyimpan data wajah.', 'text-danger');
    } finally {
      busy = false;
      captureButton.disabled = !modelsReady || !stream;
    }
  });

  window.addEventListener('beforeunload', function () {
    if (stream) stream.getTracks().forEach(track => track.stop());
  });

  loadModels();
})();
