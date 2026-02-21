(function () {
  'use strict';

  const form = document.getElementById('biodata-form');
  const preview = document.getElementById('biodata-preview');
  const photoInput = document.getElementById('photo');
  const photoPreviewEl = document.getElementById('photoPreview');
  const previewPhotoEl = document.getElementById('previewPhoto');
  const templateSelect = document.getElementById('template');
  const btnDownload = document.getElementById('btnDownload');

  var tabOrder = ['personal', 'parents', 'maternal', 'address'];

  function goToSection(tabId) {
    document.querySelectorAll('.tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-tab') === tabId);
    });
    document.querySelectorAll('.form-section').forEach(function (s) {
      s.classList.toggle('active', s.id === 'section-' + tabId);
    });
    var idx = tabOrder.indexOf(tabId);
    document.getElementById('btnPrev').disabled = idx <= 0;
    document.getElementById('btnNext').disabled = idx >= tabOrder.length - 1;
  }

  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      goToSection(this.getAttribute('data-tab'));
    });
  });

  document.getElementById('btnNext').addEventListener('click', function () {
    var active = document.querySelector('.form-section.active');
    if (!active) return;
    var currentId = active.id.replace('section-', '');
    var idx = tabOrder.indexOf(currentId);
    if (idx < tabOrder.length - 1) goToSection(tabOrder[idx + 1]);
  });

  document.getElementById('btnPrev').addEventListener('click', function () {
    var active = document.querySelector('.form-section.active');
    if (!active) return;
    var currentId = active.id.replace('section-', '');
    var idx = tabOrder.indexOf(currentId);
    if (idx > 0) goToSection(tabOrder[idx - 1]);
  });

  // ---- "Other" specify toggles ----
  var genderEl = document.getElementById('gender');
  var genderOtherWrap = document.getElementById('genderOtherWrap');
  if (genderEl && genderOtherWrap) {
    genderEl.addEventListener('change', function () {
      genderOtherWrap.style.display = this.value === 'Other' ? 'block' : 'none';
    });
  }
  var guardianRelEl = document.getElementById('guardianRelation');
  var guardianOtherWrap = document.getElementById('guardianOtherWrap');
  if (guardianRelEl && guardianOtherWrap) {
    guardianRelEl.addEventListener('change', function () {
      guardianOtherWrap.style.display = this.value === 'Other' ? 'block' : 'none';
    });
  }

  // ---- Composite field: time + place of birth ----
  function getTimePlaceBirth() {
    var time = document.getElementById('timeOfBirth').value;
    var place = document.getElementById('placeOfBirth').value;
    if (!time && !place) return '';
    return [time, place].filter(Boolean).join(' / ');
  }

  function makeBrotherEntry(index) {
    var div = document.createElement('div');
    div.className = 'repeat-entry brother-entry';
    div.innerHTML =
      '<div class="repeat-entry-fields">' +
        '<input type="text" class="brother-name" placeholder="Name" />' +
        '<input type="text" class="brother-occupation" placeholder="Occupation" />' +
        '<select class="brother-type"><option value="">Elder / Younger</option><option value="Elder">Elder</option><option value="Younger">Younger</option></select>' +
      '</div>' +
      '<button type="button" class="btn-remove" title="Remove">×</button>';
    div.querySelector('.btn-remove').addEventListener('click', function () {
      div.remove();
      updatePreview();
    });
    return div;
  }

  function makeSisterEntry(index) {
    var div = document.createElement('div');
    div.className = 'repeat-entry sister-entry';
    div.innerHTML =
      '<div class="repeat-entry-fields">' +
        '<input type="text" class="sister-name" placeholder="Name" />' +
        '<input type="text" class="sister-occupation" placeholder="Occupation" />' +
        '<select class="sister-type"><option value="">Elder / Younger</option><option value="Elder">Elder</option><option value="Younger">Younger</option></select>' +
      '</div>' +
      '<button type="button" class="btn-remove" title="Remove">×</button>';
    div.querySelector('.btn-remove').addEventListener('click', function () {
      div.remove();
      updatePreview();
    });
    return div;
  }

  document.getElementById('add-brother').addEventListener('click', function () {
    var list = document.getElementById('brothers-list');
    list.appendChild(makeBrotherEntry(list.children.length));
    updatePreview();
  });

  document.getElementById('add-sister').addEventListener('click', function () {
    var list = document.getElementById('sisters-list');
    list.appendChild(makeSisterEntry(list.children.length));
    updatePreview();
  });

  function getBrothers() {
    var entries = document.querySelectorAll('#brothers-list .brother-entry');
    var parts = [];
    for (var i = 0; i < entries.length; i++) {
      var name = (entries[i].querySelector('.brother-name').value || '').trim();
      var occ = (entries[i].querySelector('.brother-occupation').value || '').trim();
      var type = (entries[i].querySelector('.brother-type').value || '').trim();
      if (!name && !occ && !type) continue;
      var s = name || '—';
      if (type) s += ' (' + type + ')';
      if (occ) s += ' – ' + occ;
      parts.push(s);
    }
    return parts.join('; ') || '';
  }

  function getSisters() {
    var entries = document.querySelectorAll('#sisters-list .sister-entry');
    var parts = [];
    for (var i = 0; i < entries.length; i++) {
      var name = (entries[i].querySelector('.sister-name').value || '').trim();
      var occ = (entries[i].querySelector('.sister-occupation').value || '').trim();
      var type = (entries[i].querySelector('.sister-type').value || '').trim();
      if (!name && !occ && !type) continue;
      var s = name || '—';
      if (type) s += ' (' + type + ')';
      if (occ) s += ' – ' + occ;
      parts.push(s);
    }
    return parts.join('; ') || '';
  }

  // ---- Map form field id -> preview data-field (some are composite) ----
  var fieldMap = {
    fullName: 'fullName',
    gender: 'gender',
    dateOfBirth: 'dateOfBirth',
    religion: 'religion',
    caste: 'caste',
    height: 'height',
    complexion: 'complexion',
    bloodGroup: 'bloodGroup',
    maritalStatus: 'maritalStatus',
    education: 'education',
    occupation: 'occupation',
    annualIncome: 'annualIncome',
    hobbies: 'hobbies',
    horoscope: 'horoscope',
    manglik: 'manglik',
    partnerPreferences: 'partnerPreferences',
    familyType: 'familyType',
    fatherName: 'fatherName',
    fatherOccupation: 'fatherOccupation',
    motherName: 'motherName',
    motherOccupation: 'motherOccupation',
    familyValues: 'familyValues',
    maternalPlace: 'maternalPlace',
    phone: 'phone',
    email: 'email',
    address: 'address'
  };

  function formatHeight(val) {
    if (!val) return '';
    val = String(val).trim();
    return /^\d+$/.test(val) ? val + ' cm' : val;
  }

  var shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function formatDateOfBirth(val) {
    if (!val || typeof val !== 'string') return '';
    val = val.trim();
    var m = val.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return val;
    var dd = parseInt(m[3], 10);
    var monthIndex = parseInt(m[2], 10) - 1;
    var month = shortMonths[monthIndex] || m[2];
    var year = m[1];
    return dd + ' ' + month + ' ' + year;
  }

  function setPreviewField(dataField, value, previewEls) {
    previewEls.forEach(function (node) {
      var isEmpty = !value || value.trim() === '';
      if (node.tagName === 'DD') {
        node.textContent = value;
        var dt = node.previousElementSibling;
        if (dt) {
          dt.classList.toggle('preview-row-hidden', isEmpty);
          node.classList.toggle('preview-row-hidden', isEmpty);
        }
      } else if (node.tagName === 'P') {
        node.textContent = value;
        node.classList.toggle('preview-row-hidden', isEmpty);
      } else if (node.tagName === 'H1') {
        node.textContent = value || '';
        node.classList.toggle('preview-row-hidden', isEmpty);
      }
    });
  }

  function getGenderDisplay() {
    var g = document.getElementById('gender');
    var other = document.getElementById('genderOther');
    if (!g || g.value !== 'Other') return g ? (g.value || '').trim() : '';
    return (other && other.value) ? other.value.trim() : 'Other';
  }

  function getGuardianDisplay() {
    var rel = document.getElementById('guardianRelation');
    var other = document.getElementById('guardianOther');
    var contact = document.getElementById('guardianContact');
    if (!rel || !rel.value) return (contact && contact.value) ? contact.value.trim() : '';
    var relLabel = rel.value === 'Other' && other && other.value.trim() ? other.value.trim() : rel.value;
    var cont = (contact && contact.value) ? contact.value.trim() : '';
    return cont ? relLabel + ': ' + cont : relLabel;
  }

  function updatePreview() {
    Object.keys(fieldMap).forEach(function (id) {
      var dataField = fieldMap[id];
      var el = document.getElementById(id);
      var value = el ? (el.value || '').trim() : '';
      if (id === 'height') value = formatHeight(value);
      if (id === 'dateOfBirth') value = formatDateOfBirth(value);
      if (id === 'gender') value = getGenderDisplay();
      var previewEls = preview.querySelectorAll('[data-field="' + dataField + '"]');
      setPreviewField(dataField, value, previewEls);
    });

    var timePlace = getTimePlaceBirth();
    setPreviewField('timePlaceBirth', timePlace, preview.querySelectorAll('[data-field="timePlaceBirth"]'));

    setPreviewField('brothers', getBrothers(), preview.querySelectorAll('[data-field="brothers"]'));
    setPreviewField('sisters', getSisters(), preview.querySelectorAll('[data-field="sisters"]'));
    setPreviewField('maternalNames', getMaternalNames(), preview.querySelectorAll('[data-field="maternalNames"]'));
    setPreviewField('guardianDisplay', getGuardianDisplay(), preview.querySelectorAll('[data-field="guardianDisplay"]'));
  }

  function makeMaternalEntry() {
    var div = document.createElement('div');
    div.className = 'repeat-entry maternal-entry';
    div.innerHTML =
      '<div class="repeat-entry-fields">' +
        '<select class="maternal-relation">' +
          '<option value="">Relation</option>' +
          '<option value="Grandfather">Grandfather</option>' +
          '<option value="Grandmother">Grandmother</option>' +
          '<option value="Uncle">Uncle</option>' +
          '<option value="Aunt">Aunt</option>' +
          '<option value="Mama">Mama</option>' +
          '<option value="Other">Other</option>' +
        '</select>' +
        '<input type="text" class="maternal-name" placeholder="Name" />' +
        '<div class="other-specify-wrap maternal-other-wrap" style="display: none;">' +
          '<input type="text" class="maternal-relation-other" placeholder="Specify (other)" />' +
        '</div>' +
      '</div>' +
      '<button type="button" class="btn-remove" title="Remove">×</button>';
    var relSelect = div.querySelector('.maternal-relation');
    var otherWrap = div.querySelector('.maternal-other-wrap');
    relSelect.addEventListener('change', function () {
      otherWrap.style.display = this.value === 'Other' ? 'block' : 'none';
      updatePreview();
    });
    div.querySelector('.btn-remove').addEventListener('click', function () {
      div.remove();
      updatePreview();
    });
    return div;
  }

  document.getElementById('add-maternal').addEventListener('click', function () {
    document.getElementById('maternal-list').appendChild(makeMaternalEntry());
    updatePreview();
  });

  function getMaternalNames() {
    var entries = document.querySelectorAll('#maternal-list .maternal-entry');
    var parts = [];
    for (var i = 0; i < entries.length; i++) {
      var rel = (entries[i].querySelector('.maternal-relation').value || '').trim();
      var name = (entries[i].querySelector('.maternal-name').value || '').trim();
      if (rel === 'Other') {
        var otherVal = (entries[i].querySelector('.maternal-relation-other').value || '').trim();
        rel = otherVal || 'Other';
      }
      if (!name && !rel) continue;
      if (rel) parts.push(rel + ': ' + (name || '—'));
      else parts.push(name || '—');
    }
    return parts.join('\n') || '';
  }

  // Initial one empty brother and one empty sister (optional – start empty and user adds)
  document.getElementById('brothers-list').appendChild(makeBrotherEntry(0));
  document.getElementById('sisters-list').appendChild(makeSisterEntry(0));
  document.getElementById('maternal-list').appendChild(makeMaternalEntry());

  // ---- Extra photos (Page 2) ----
  function syncExtraPhotosToPreview() {
    var container = document.getElementById('preview-extra-photos');
    var page2 = document.getElementById('preview-page-2');
    var entries = document.querySelectorAll('#extra-photos-list .extra-photo-entry');
    var html = '';
    for (var i = 0; i < entries.length; i++) {
      var dataUrl = entries[i].dataset.dataurl;
      if (dataUrl) html += '<img src="' + dataUrl + '" alt="Photo ' + (i + 1) + '" />';
    }
    container.innerHTML = html;
    if (page2) page2.style.display = html ? 'block' : 'none';
  }

  function makeExtraPhotoEntry() {
    var div = document.createElement('div');
    div.className = 'repeat-entry extra-photo-entry';
    div.innerHTML =
      '<div class="repeat-entry-fields">' +
        '<input type="file" class="extra-photo-input" accept="image/*" />' +
        '<div class="extra-photo-thumb-wrap"><img class="extra-photo-preview" alt="" /></div>' +
      '</div>' +
      '<button type="button" class="btn-remove" title="Remove">×</button>';
    var fileInput = div.querySelector('.extra-photo-input');
    var thumb = div.querySelector('.extra-photo-preview');
    fileInput.addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file || !file.type.startsWith('image/')) {
        div.removeAttribute('data-dataurl');
        thumb.removeAttribute('src');
        thumb.style.display = 'none';
        syncExtraPhotosToPreview();
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        div.dataset.dataurl = reader.result;
        thumb.src = reader.result;
        thumb.style.display = 'block';
        syncExtraPhotosToPreview();
      };
      reader.readAsDataURL(file);
    });
    div.querySelector('.btn-remove').addEventListener('click', function () {
      div.remove();
      syncExtraPhotosToPreview();
    });
    return div;
  }

  document.getElementById('add-extra-photo').addEventListener('click', function () {
    document.getElementById('extra-photos-list').appendChild(makeExtraPhotoEntry());
  });

  form.addEventListener('input', updatePreview);
  form.addEventListener('change', updatePreview);

  // Initial sync
  updatePreview();

  // ---- Photo ----
  photoInput.addEventListener('change', function () {
    var file = this.files && this.files[0];
    if (!file || !file.type.startsWith('image/')) {
      photoPreviewEl.innerHTML = '<span class="placeholder">No photo selected</span>';
      previewPhotoEl.innerHTML = '<span>Photo</span>';
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = reader.result;
      photoPreviewEl.innerHTML = '<img src="' + dataUrl + '" alt="Preview" />';
      previewPhotoEl.innerHTML = '<img src="' + dataUrl + '" alt="Profile" />';
    };
    reader.readAsDataURL(file);
  });

  // ---- Template ----
  templateSelect.addEventListener('change', function () {
    preview.classList.remove('template-classic', 'template-minimal', 'template-traditional');
    preview.classList.add('template-' + this.value);
  });

  // ---- Download PDF (generate real PDF file) ----
  // Convert image src to data URL to avoid tainted canvas (SecurityError on toDataURL)
  function imgToDataURL(img) {
    var src = img.src || img.getAttribute('src');
    if (!src || src.indexOf('data:') === 0) return Promise.resolve();
    var url = src;
    try {
      url = new URL(src, window.location.href).href;
    } catch (e) {}
    return fetch(url).then(function (r) { return r.blob(); }).then(function (blob) {
      return new Promise(function (resolve, reject) {
        var fr = new FileReader();
        fr.onload = function () { img.src = fr.result; resolve(); };
        fr.onerror = reject;
        fr.readAsDataURL(blob);
      });
    });
  }

  function ensureImagesDataURLs(element) {
    var imgs = element.querySelectorAll('img');
    var promises = [];
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].src || imgs[i].getAttribute('src');
      if (src && src.indexOf('data:') !== 0) promises.push(imgToDataURL(imgs[i]));
    }
    return promises.length ? Promise.all(promises) : Promise.resolve();
  }

  btnDownload.addEventListener('click', function () {
    if (typeof html2pdf === 'undefined') {
      alert('PDF library failed to load. Open this page via a local server (e.g. run "npx serve ." in the project folder).');
      return;
    }

    var element = document.getElementById('biodata-preview');
    var name = (document.getElementById('fullName').value || 'biodata').trim().replace(/\s+/g, '-');
    var filename = name + '-marriage-biodata.pdf';

    var opt = {
      margin: 8,
      filename: filename,
      image: { type: 'jpeg', quality: 0.95 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { before: '.preview-page-2' }
    };

    function resetButton() {
      btnDownload.disabled = false;
      btnDownload.textContent = 'Download PDF';
    }

    function runPdf() {
      element.classList.add('pdf-export');
      var reflow = requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          var fallback = setTimeout(resetButton, 15000);
          html2pdf().set(opt).from(element).save(filename).then(function () {
            clearTimeout(fallback);
            element.classList.remove('pdf-export');
            resetButton();
          }).catch(function (err) {
            clearTimeout(fallback);
            element.classList.remove('pdf-export');
            console.error('PDF error:', err);
            resetButton();
          });
        });
      });
    }

    btnDownload.disabled = true;
    btnDownload.textContent = 'Generating…';

    ensureImagesDataURLs(element).then(runPdf).catch(function (err) {
      console.error('Image conversion failed (use a local server for PDF export):', err);
      alert('Could not load images for PDF. Please run this page from a local server (e.g. "npx serve ." in the project folder) and try again.');
      resetButton();
    });
  });
})();
