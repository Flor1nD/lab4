(function () {
  'use strict';

  const STORAGE_KEY_LIST = 'reading-list';
  const STORAGE_KEY_FILTER = 'reading-filter';
  const SESSION_KEY_DRAFT = 'reading-draft';

  let records = [];
  let currentFilter = 'all';

  const inputTitle = document.getElementById('input-title');
  const btnAdd = document.getElementById('btn-add');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const recordList = document.getElementById('record-list');
  const emptyMessage = document.getElementById('empty-message');
  const errorMessage = document.getElementById('error-message');

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.style.display = 'block';
    setTimeout(function () {
      errorMessage.style.display = 'none';
    }, 5000);
  }


  function loadFromStorage() {
    try {
      var rawList = localStorage.getItem(STORAGE_KEY_LIST);
      var rawFilter = localStorage.getItem(STORAGE_KEY_FILTER);

      if (rawList !== null) {
        var parsed = JSON.parse(rawList);
        if (Array.isArray(parsed) && parsed.every(function (r) {
          return r && typeof r.id === 'string' && typeof r.title === 'string' && typeof r.read === 'boolean';
        })) {
          records = parsed;
        } else {
          showError('Список повреждён. Начинаем с пустого.');
          records = [];
        }
      } else {
        records = [];
      }

      if (rawFilter === 'unread' || rawFilter === 'read') {
        currentFilter = rawFilter;
      } else {
        currentFilter = 'all';
      }
    } catch (e) {
      showError('Ошибка чтения localStorage. Начинаем с пустого.');
      records = [];
      currentFilter = 'all';
    }
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_LIST, JSON.stringify(records));
      localStorage.setItem(STORAGE_KEY_FILTER, currentFilter);
    } catch (e) {
      showError('Ошибка записи в localStorage. Данные потеряются при обновлении.');
    }
  }


  function saveDraft(text) {
    try {
      sessionStorage.setItem(SESSION_KEY_DRAFT, text);
    } catch (e) {
    }
  }

  function loadDraft() {
    try {
      return sessionStorage.getItem(SESSION_KEY_DRAFT);
    } catch (e) {
      return null;
    }
  }

  function clearDraft() {
    try {
      sessionStorage.removeItem(SESSION_KEY_DRAFT);
    } catch (e) {
    }
  }


  function getFilteredRecords() {
    if (currentFilter === 'read') {
      return records.filter(function (r) { return r.read; });
    }
    if (currentFilter === 'unread') {
      return records.filter(function (r) { return !r.read; });
    }
    return records;
  }


  function render() {
    recordList.innerHTML = '';
    var filtered = getFilteredRecords();

    if (filtered.length === 0) {
      emptyMessage.style.display = 'block';
    } else {
      emptyMessage.style.display = 'none';
    }

    filtered.forEach(function (record) {
      var li = document.createElement('li');
      li.className = 'record-item' + (record.read ? ' status-read' : '');

      var titleSpan = document.createElement('span');
      titleSpan.className = 'title';
      titleSpan.textContent = record.title;

      var btnToggle = document.createElement('button');
      btnToggle.className = 'btn-toggle';
      btnToggle.textContent = record.read ? 'Скрыть' : 'Прочитано';
      btnToggle.addEventListener('click', function () {
        toggleRead(record.id);
      });

      var btnDelete = document.createElement('button');
      btnDelete.className = 'btn-delete';
      btnDelete.textContent = 'Удалить';
      btnDelete.addEventListener('click', function () {
        deleteRecord(record.id);
      });

      li.appendChild(titleSpan);
      li.appendChild(btnToggle);
      li.appendChild(btnDelete);
      recordList.appendChild(li);
    });
  }


  function addRecord() {
    var raw = inputTitle.value.trim();
    if (!raw) {
      return;
    }

    var record = {
      id: generateId(),
      title: raw,
      read: false
    };

    records.push(record);
    inputTitle.value = '';
    clearDraft();
    saveToStorage();
    render();
  }

  function toggleRead(id) {
    for (var i = 0; i < records.length; i++) {
      if (records[i].id === id) {
        records[i].read = !records[i].read;
        break;
      }
    }
    saveToStorage();
    render();
  }

  function deleteRecord(id) {
    records = records.filter(function (r) { return r.id !== id; });
    saveToStorage();
    render();
  }

  function setFilter(filter) {
    currentFilter = filter;
    filterButtons.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
    });
    saveToStorage();
    render();
  }


  btnAdd.addEventListener('click', addRecord);

  inputTitle.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      addRecord();
    }
  });

  inputTitle.addEventListener('input', function () {
    saveDraft(inputTitle.value);
  });

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setFilter(btn.getAttribute('data-filter'));
    });
  });


  loadFromStorage();

  var draft = loadDraft();
  if (draft) {
    inputTitle.value = draft;
  }

  filterButtons.forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === currentFilter);
  });

  render();
})();
