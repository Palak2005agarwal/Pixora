// Pixora authenticated frontend integration.
document.addEventListener('DOMContentLoaded', () => {
  const apiMeta = document.querySelector('meta[name="pixora-api-base"]');
  const API_BASE_URL = apiMeta?.content || 'http://127.0.0.1:5000/api';

  const galleryState = { activeEmotion: 'All', images: [] };

  const ui = {
    navToggle: document.querySelector('.nav-toggle'),
    navLinks: document.querySelector('.nav-links'),
    allAnchorLinks: document.querySelectorAll('.nav-links a[href^="#"], .btn[href^="#"]'),
    themeToggle: document.getElementById('theme-toggle'),
    sectionCards: document.querySelectorAll('.reveal'),
    filterButtons: document.querySelectorAll('.filter-btn'),
    galleryGrid: document.getElementById('gallery-grid'),
    modal: document.getElementById('image-modal'),
    modalImage: document.getElementById('modal-image'),
    modalEmotion: document.getElementById('modal-emotion'),
    modalCaption: document.getElementById('modal-caption'),
    uploadForm: document.getElementById('upload-form'),
    titleInput: document.getElementById('photo-title'),
    emotionInput: document.getElementById('emotion-tag'),
    captionInput: document.getElementById('photo-description'),
    captionCounter: document.getElementById('caption-counter'),
    imageUrlInput: document.getElementById('photo-url'),
    imageFileInput: document.getElementById('photo-file'),
    previewImage: document.getElementById('upload-preview'),
    formMessage: document.getElementById('form-message'),
    logoutBtn: document.getElementById('logout-btn'),
  };

  const token = localStorage.getItem('pixora-token');

  function logout(message) {
    localStorage.removeItem('pixora-token');
    localStorage.removeItem('pixora-user');
    if (message && ui.formMessage) {
      ui.formMessage.textContent = message;
      ui.formMessage.classList.add('error');
    }
    window.location.href = 'login.html';
  }

  function authHeaders() {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  function apiOrigin() {
    try {
      return new URL(API_BASE_URL).origin;
    } catch {
      return 'http://127.0.0.1:5000';
    }
  }

  function normalizeImageUrl(url) {
    return url && url.startsWith('/uploads/') ? `${apiOrigin()}${url}` : url;
  }

  async function fetchMyPhotos() {
    const query = galleryState.activeEmotion !== 'All' ? `?emotion=${encodeURIComponent(galleryState.activeEmotion)}` : '';
    const response = await fetch(`${API_BASE_URL}/photos/my${query}`, { headers: authHeaders() });

    if (response.status === 401) {
      logout('Session expired. Please login again.');
      return;
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to fetch photos.');
    galleryState.images = data.map((item) => ({ ...item, imageUrl: normalizeImageUrl(item.imageUrl) }));
  }

  async function createPhoto(formData) {
    const response = await fetch(`${API_BASE_URL}/photos`, {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    });

    if (response.status === 401) {
      logout('Session expired. Please login again.');
      return;
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Upload failed.');
    return data;
  }

  async function deletePhoto(id) {
    const response = await fetch(`${API_BASE_URL}/photos/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });

    if (response.status === 401) {
      logout('Session expired. Please login again.');
      return;
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Delete failed.');
    return data;
  }

  function createGalleryCard(item) {
    const card = document.createElement('article');
    card.className = 'gallery-item';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery-open';
    button.setAttribute('aria-label', `Open ${item.emotion} photo: ${item.caption}`);

    const image = document.createElement('img');
    image.src = item.imageUrl;
    image.alt = item.caption;
    image.loading = 'lazy';

    const meta = document.createElement('div');
    meta.className = 'gallery-meta';

    const emotion = document.createElement('span');
    emotion.className = 'emotion-tag';
    emotion.textContent = item.emotion;

    const caption = document.createElement('p');
    caption.className = 'gallery-caption';
    caption.textContent = item.caption;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'photo-delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', async (event) => {
      event.stopPropagation();
      try {
        await deletePhoto(item._id);
        await refreshGallery();
      } catch (error) {
        if (ui.formMessage) {
          ui.formMessage.textContent = error.message;
          ui.formMessage.classList.add('error');
        }
      }
    });

    meta.append(emotion, caption, deleteBtn);
    button.append(image, meta);
    button.addEventListener('click', () => openModal(item));
    card.appendChild(button);
    return card;
  }

  function renderGallery() {
    if (!ui.galleryGrid) return;
    ui.galleryGrid.innerHTML = '';
    if (!galleryState.images.length) {
      ui.galleryGrid.innerHTML = '<p>No photos found. Upload your first emotional shot.</p>';
      return;
    }
    galleryState.images.forEach((item) => ui.galleryGrid.appendChild(createGalleryCard(item)));
  }

  async function refreshGallery() {
    await fetchMyPhotos();
    renderGallery();
  }

  function openModal(item) {
    if (!ui.modal) return;
    ui.modalImage.src = item.imageUrl;
    ui.modalEmotion.textContent = item.emotion;
    ui.modalCaption.textContent = item.caption;
    ui.modal.classList.add('is-open');
    ui.modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!ui.modal) return;
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function setupCoreUi() {
    if (!token) {
      window.location.href = 'login.html';
      return;
    }

    ui.logoutBtn?.addEventListener('click', () => logout());

    ui.filterButtons.forEach((button) => {
      button.addEventListener('click', async () => {
        galleryState.activeEmotion = button.dataset.emotion || 'All';
        ui.filterButtons.forEach((btn) => btn.classList.remove('is-active'));
        button.classList.add('is-active');
        await refreshGallery();
      });
    });

    ui.captionInput?.addEventListener('input', () => {
      if (ui.captionCounter) ui.captionCounter.textContent = `${ui.captionInput.value.length} / 140`;
    });

    const updatePreview = () => {
      const file = ui.imageFileInput?.files?.[0];
      const url = ui.imageUrlInput?.value.trim();
      if (file) {
        ui.previewImage.src = URL.createObjectURL(file);
        ui.previewImage.classList.add('is-visible');
      } else if (url) {
        ui.previewImage.src = url;
        ui.previewImage.classList.add('is-visible');
      } else {
        ui.previewImage.removeAttribute('src');
        ui.previewImage.classList.remove('is-visible');
      }
    };

    ui.imageFileInput?.addEventListener('change', updatePreview);
    ui.imageUrlInput?.addEventListener('input', updatePreview);

    ui.uploadForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const title = ui.titleInput?.value.trim();
      const emotion = ui.emotionInput?.value.trim();
      const caption = ui.captionInput?.value.trim();
      const imageUrl = ui.imageUrlInput?.value.trim();
      const imageFile = ui.imageFileInput?.files?.[0];

      if (!title || !emotion || !caption || (!imageUrl && !imageFile)) {
        ui.formMessage.textContent = 'Please complete fields and provide image URL or file.';
        ui.formMessage.className = 'form-message error';
        return;
      }

      try {
        const formData = new FormData();
        formData.append('emotion', emotion);
        formData.append('caption', `${title} — ${caption}`);
        if (imageUrl) formData.append('imageUrl', imageUrl);
        if (imageFile) formData.append('imageFile', imageFile);

        await createPhoto(formData);
        ui.uploadForm.reset();
        if (ui.captionCounter) ui.captionCounter.textContent = '0 / 140';
        updatePreview();
        ui.formMessage.textContent = 'Photo uploaded successfully.';
        ui.formMessage.className = 'form-message success';
        await refreshGallery();
      } catch (error) {
        ui.formMessage.textContent = error.message;
        ui.formMessage.className = 'form-message error';
      }
    });

    document.addEventListener('click', (event) => {
      if (event.target instanceof HTMLElement && event.target.dataset.close === 'modal') closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && ui.modal?.classList.contains('is-open')) closeModal();
    });
  }

  setupCoreUi();
  refreshGallery().catch((error) => {
    if (ui.galleryGrid) ui.galleryGrid.innerHTML = `<p>${error.message}</p>`;
  });
});
