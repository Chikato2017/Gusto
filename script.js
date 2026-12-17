// GUSTO Restaurant — Vanilla JavaScript Interactivity

(function initGustoSite() {
  'use strict';

  /**
   * Weekly schedule (0 = Sunday ... 6 = Saturday)
   * Mon–Thu: 12:00 pm – 11:00 pm
   * Fri–Sun: 12:00 pm – 12:00 am
   */
  const SCHEDULE = {
    0: { name: 'Sunday', openHour: 12, closeHour: 24, label: '12:00 pm – 12:00 am' },
    1: { name: 'Monday', openHour: 12, closeHour: 23, label: '12:00 pm – 11:00 pm' },
    2: { name: 'Tuesday', openHour: 12, closeHour: 23, label: '12:00 pm – 11:00 pm' },
    3: { name: 'Wednesday', openHour: 12, closeHour: 23, label: '12:00 pm – 11:00 pm' },
    4: { name: 'Thursday', openHour: 12, closeHour: 23, label: '12:00 pm – 11:00 pm' },
    5: { name: 'Friday', openHour: 12, closeHour: 24, label: '12:00 pm – 12:00 am' },
    6: { name: 'Saturday', openHour: 12, closeHour: 24, label: '12:00 pm – 12:00 am' },
  };

  // ---------------------------------------------------------------------------
  // 1. Mobile Hamburger Menu
  // ---------------------------------------------------------------------------
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function setDrawerOpen(isOpen) {
    if (!hamburgerBtn || !mobileDrawer) return;
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileDrawer.hidden = !isOpen;
    document.body.classList.toggle('no-scroll', isOpen);
  }

  if (hamburgerBtn && mobileDrawer) {
    hamburgerBtn.addEventListener('click', function () {
      const currentlyOpen = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!currentlyOpen);
    });

    mobileNavLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860 && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Live Opening Hours & Today Highlight
  // ---------------------------------------------------------------------------
  function formatHourLabel(hour24) {
    if (hour24 === 24 || hour24 === 0) return '12:00 am';
    if (hour24 === 12) return '12:00 pm';
    if (hour24 > 12) return String(hour24 - 12) + ':00 pm';
    return String(hour24) + ':00 am';
  }

  function updateLiveHours() {
    const now = new Date();
    const dayIndex = now.getDay();
    const currentHour = now.getHours() + now.getMinutes() / 60;
    const todaySchedule = SCHEDULE[dayIndex];

    const liveHoursEl = document.getElementById('live-hours-value');
    const liveStatusEl = document.getElementById('live-status-text');
    const tableBadgeEl = document.getElementById('table-status-badge');

    if (todaySchedule) {
      const isOpen = currentHour >= todaySchedule.openHour && currentHour < todaySchedule.closeHour;
      const closeLabel = formatHourLabel(todaySchedule.closeHour);
      const statusText = isOpen
        ? 'Open now · Closes at ' + closeLabel
        : 'Closed now · Opens at 12:00 pm';

      if (liveHoursEl) {
        liveHoursEl.textContent = todaySchedule.name + ': ' + todaySchedule.label;
      }
      if (liveStatusEl) {
        liveStatusEl.textContent = statusText;
      }
      if (tableBadgeEl) {
        tableBadgeEl.textContent = isOpen ? 'Open Now' : 'Opens at 12:00 pm';
        tableBadgeEl.classList.toggle('is-closed', !isOpen);
      }
    }

    const dayRows = document.querySelectorAll('.hours-table tr[data-day]');
    dayRows.forEach(function (row) {
      const rowDay = Number(row.getAttribute('data-day'));
      row.classList.toggle('is-today', rowDay === dayIndex);
    });

    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(now.getFullYear());
    }
  }

  updateLiveHours();

  // ---------------------------------------------------------------------------
  // 3. Interactive Menu Category Filter
  // ---------------------------------------------------------------------------
  const filterTabs = document.querySelectorAll('[data-menu-filter]');
  const dishCards = document.querySelectorAll('#featured-dishes-grid .dish-card');
  const ledgerItems = document.querySelectorAll('#ledger-grid .ledger-item');

  function applyMenuFilter(category) {
    filterTabs.forEach(function (tab) {
      const isMatch = tab.getAttribute('data-menu-filter') === category;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });

    dishCards.forEach(function (card) {
      const cardCat = card.getAttribute('data-category');
      const show = category === 'all' || cardCat === category;
      card.classList.toggle('is-hidden', !show);
    });

    ledgerItems.forEach(function (item) {
      const itemCat = item.getAttribute('data-category');
      const show = category === 'all' || itemCat === category;
      item.classList.toggle('is-hidden', !show);
    });
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const category = tab.getAttribute('data-menu-filter') || 'all';
      applyMenuFilter(category);
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Copy Address Action
  // ---------------------------------------------------------------------------
  const copyAddressBtn = document.getElementById('copy-address-btn');
  const addressTextEl = document.getElementById('restaurant-address');
  const copyFeedbackEl = document.getElementById('copy-feedback');

  if (copyAddressBtn && addressTextEl && copyFeedbackEl) {
    copyAddressBtn.addEventListener('click', function () {
      const fullAddress =
        'GUSTO, M&G Plaza, ' + (addressTextEl.textContent || '').replace(/\s+/g, ' ').trim();

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(fullAddress)
          .then(function () {
            copyFeedbackEl.textContent = 'Address copied to clipboard.';
          })
          .catch(function () {
            copyFeedbackEl.textContent = fullAddress;
          });
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = fullAddress;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'absolute';
        tempInput.style.left = '-9999px';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          document.execCommand('copy');
          copyFeedbackEl.textContent = 'Address copied to clipboard.';
        } catch (_err) {
          copyFeedbackEl.textContent = fullAddress;
        }
        document.body.removeChild(tempInput);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Reservation Forms (Inline & Modal) with Dynamic Time Slots
  // ---------------------------------------------------------------------------
  function getTodayIsoDate() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function populateTimeSlots(dateInput, timeSelect) {
    if (!dateInput || !timeSelect) return;

    const selectedDateStr = dateInput.value || getTodayIsoDate();
    const parts = selectedDateStr.split('-').map(Number);
    const localDate =
      parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
    const daySchedule = SCHEDULE[localDate.getDay()] || SCHEDULE[1];

    // Last seating 1 hour before close
    const lastSeatingHour = daySchedule.closeHour - 1;
    const previousValue = timeSelect.value;

    timeSelect.innerHTML = '';
    for (let hour = daySchedule.openHour; hour <= lastSeatingHour; hour += 1) {
      const slots = [0, 30];
      slots.forEach(function (minute) {
        if (hour === lastSeatingHour && minute === 30) return;
        const suffix = hour >= 12 && hour < 24 ? 'pm' : 'am';
        const displayHour = hour > 12 ? hour - 12 : hour;
        const label =
          String(displayHour) + ':' + (minute === 0 ? '00' : '30') + ' ' + suffix;
        const option = document.createElement('option');
        option.value = label;
        option.textContent = label;
        timeSelect.appendChild(option);
      });
    }

    if (previousValue) {
      const match = Array.from(timeSelect.options).find(function (opt) {
        return opt.value === previousValue;
      });
      if (match) {
        timeSelect.value = previousValue;
        return;
      }
    }

    // Default to 7:00 pm if available
    const defaultOpt = Array.from(timeSelect.options).find(function (opt) {
      return opt.value === '7:00 pm';
    });
    if (defaultOpt) {
      timeSelect.value = '7:00 pm';
    }
  }

  function setupReservationForm(config) {
    const form = document.getElementById(config.formId);
    const dateInput = document.getElementById(config.dateId);
    const timeSelect = document.getElementById(config.timeId);
    const errorEl = document.getElementById(config.errorId);
    const successEl = document.getElementById(config.successId);
    const detailsEl = document.getElementById(config.detailsId);

    if (!form || !dateInput || !timeSelect || !errorEl || !successEl || !detailsEl) {
      return;
    }

    const todayIso = getTodayIsoDate();
    dateInput.min = todayIso;
    if (!dateInput.value) {
      dateInput.value = todayIso;
    }
    populateTimeSlots(dateInput, timeSelect);

    dateInput.addEventListener('change', function () {
      populateTimeSlots(dateInput, timeSelect);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      errorEl.textContent = '';

      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const phone = String(formData.get('phone') || '').trim();
      const dateVal = String(formData.get('date') || '').trim();
      const timeVal = String(formData.get('time') || '').trim();
      const guestsVal = String(formData.get('guests') || '').trim();
      const optionVal = String(formData.get('option') || '').trim();

      if (name.length < 2) {
        errorEl.textContent = 'Please enter your full name (at least 2 characters).';
        return;
      }

      const digitsOnly = phone.replace(/\D/g, '');
      if (digitsOnly.length < 7) {
        errorEl.textContent = 'Please enter a valid contact phone number.';
        return;
      }

      if (!dateVal || dateVal < todayIso) {
        errorEl.textContent = 'Please choose today or a future date.';
        return;
      }

      detailsEl.textContent =
        name +
        ' · ' +
        guestsVal +
        (guestsVal === '10' ? '+ guests' : ' guests') +
        ' · ' +
        optionVal +
        ' on ' +
        dateVal +
        ' at ' +
        timeVal +
        '. Our Wuse host desk may reach out at ' +
        phone +
        ' to confirm seating.';

      form.hidden = true;
      successEl.hidden = false;
    });
  }

  setupReservationForm({
    formId: 'inline-reserve-form',
    dateId: 'res-date',
    timeId: 'res-time',
    errorId: 'inline-form-error',
    successId: 'inline-reserve-success',
    detailsId: 'inline-success-details',
  });

  setupReservationForm({
    formId: 'modal-reserve-form',
    dateId: 'm-date',
    timeId: 'm-time',
    errorId: 'modal-form-error',
    successId: 'modal-reserve-success',
    detailsId: 'modal-success-details',
  });

  const inlineResetBtn = document.getElementById('inline-reset-btn');
  const inlineForm = document.getElementById('inline-reserve-form');
  const inlineSuccess = document.getElementById('inline-reserve-success');
  if (inlineResetBtn && inlineForm && inlineSuccess) {
    inlineResetBtn.addEventListener('click', function () {
      inlineForm.reset();
      const dateInput = document.getElementById('res-date');
      const timeSelect = document.getElementById('res-time');
      if (dateInput instanceof HTMLInputElement) {
        dateInput.value = getTodayIsoDate();
      }
      populateTimeSlots(dateInput, timeSelect);
      inlineSuccess.hidden = true;
      inlineForm.hidden = false;
    });
  }

  // Modal open/close controls
  const reserveModal = document.getElementById('reserve-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalDoneBtn = document.getElementById('modal-done-btn');
  const modalForm = document.getElementById('modal-reserve-form');
  const modalSuccess = document.getElementById('modal-reserve-success');
  const openReserveTriggers = document.querySelectorAll('[data-open-reserve]');
  let lastFocusedTrigger = null;

  function openReserveModal(triggerEl) {
    if (!reserveModal) return;
    lastFocusedTrigger = triggerEl || null;
    setDrawerOpen(false);
    if (modalForm && modalSuccess) {
      modalForm.hidden = false;
      modalSuccess.hidden = true;
    }
    reserveModal.hidden = false;
    document.body.classList.add('no-scroll');
    const nameInput = document.getElementById('m-name');
    if (nameInput) {
      nameInput.focus();
    }
  }

  function closeReserveModal() {
    if (!reserveModal) return;
    reserveModal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocusedTrigger instanceof HTMLElement) {
      lastFocusedTrigger.focus();
    }
  }

  openReserveTriggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      openReserveModal(btn);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeReserveModal);
  }

  if (modalDoneBtn) {
    modalDoneBtn.addEventListener('click', function () {
      if (modalForm) modalForm.reset();
      closeReserveModal();
    });
  }

  if (reserveModal) {
    reserveModal.addEventListener('click', function (event) {
      if (event.target === reserveModal) {
        closeReserveModal();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Gallery Lightbox
  // ---------------------------------------------------------------------------
  const galleryTiles = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeLightboxIndex = 0;

  function renderLightboxSlide(index) {
    if (!galleryTiles.length || !lightboxImg || !lightboxCaption) return;
    activeLightboxIndex = (index + galleryTiles.length) % galleryTiles.length;
    const tile = galleryTiles[activeLightboxIndex];
    const src = tile.getAttribute('data-lightbox-src') || '';
    const caption = tile.getAttribute('data-lightbox-caption') || '';
    const imgEl = tile.querySelector('img');
    const alt = imgEl ? imgEl.getAttribute('alt') || caption : caption;

    lightboxImg.setAttribute('src', src);
    lightboxImg.setAttribute('alt', alt);
    lightboxCaption.textContent =
      caption + ' (' + String(activeLightboxIndex + 1) + ' / ' + String(galleryTiles.length) + ')';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightboxSlide(index);
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    const triggerTile = galleryTiles[activeLightboxIndex];
    if (triggerTile instanceof HTMLElement) {
      triggerTile.focus();
    }
  }

  galleryTiles.forEach(function (tile, idx) {
    tile.addEventListener('click', function () {
      openLightbox(idx);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function () {
      renderLightboxSlide(activeLightboxIndex - 1);
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', function () {
      renderLightboxSlide(activeLightboxIndex + 1);
    });
  }
  if (lightbox) {
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  // Global keyboard handler (Escape + Lightbox arrows)
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
        return;
      }
      if (reserveModal && !reserveModal.hidden) {
        closeReserveModal();
        return;
      }
      if (mobileDrawer && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        if (hamburgerBtn) hamburgerBtn.focus();
      }
    } else if (lightbox && !lightbox.hidden) {
      if (event.key === 'ArrowLeft') {
        renderLightboxSlide(activeLightboxIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderLightboxSlide(activeLightboxIndex + 1);
      }
    }
  });

  // ---------------------------------------------------------------------------
  // 7. Image Error Fallback Handler
  // ---------------------------------------------------------------------------
  document.querySelectorAll('.media-frame img').forEach(function (img) {
    img.addEventListener('error', function () {
      if (img.parentElement) {
        img.parentElement.classList.add('is-broken');
      }
    });
  });
})();
