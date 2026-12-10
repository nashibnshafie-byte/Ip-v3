const STORAGE_KEY = 'yes_queensbay_iphone18_bookings_v1';

const bookingForm = document.getElementById('bookingForm');
const editingIdInput = document.getElementById('editingId');
const formTitle = document.getElementById('formTitle');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const resetFormBtn = document.getElementById('resetFormBtn');
const submitBtn = document.getElementById('submitBtn');

const bookingDateInput = document.getElementById('bookingDate');
const customerNameInput = document.getElementById('customerName');
const phoneModelInput = document.getElementById('phoneModel');
const phoneColorInput = document.getElementById('phoneColor');
const phoneStorageInput = document.getElementById('phoneStorage');
const phoneNumberInput = document.getElementById('phoneNumber');
const bookingStatusInput = document.getElementById('bookingStatus');
const waPreviewText = document.getElementById('waPreviewText');

const bookingTableBody = document.getElementById('bookingTableBody');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const filterStatus = document.getElementById('filterStatus');
const filterModel = document.getElementById('filterModel');

const statTotal = document.getElementById('statTotal');
const statPending = document.getElementById('statPending');
const statCancelled = document.getElementById('statCancelled');
const statNoAnswer = document.getElementById('statNoAnswer');
const statWaiting = document.getElementById('statWaiting');

const exportCsvBtn = document.getElementById('exportCsvBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const installBtn = document.getElementById('installBtn');
const offlineBadge = document.getElementById('offlineBadge');

let bookings = [];
let deferredPrompt = null;

function getTodayISO() {
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - tzOffset).toISOString().split('T')[0];
}

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    bookings = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(bookings)) bookings = [];
  } catch (err) {
    console.error('Failed to load local bookings:', err);
    bookings = [];
  }
}

function saveBookings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function normalizeWhatsAppPhone(rawPhone) {
  let digits = String(rawPhone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('01')) {
    digits = '6' + digits;
  }
  return digits;
}

function buildWhatsAppUrl(booking) {
  const normalized = normalizeWhatsAppPhone(booking.phoneNumber);
  if (!normalized) return '';
  const message = `Hi ${booking.customerName}, greetings from YES Queensbay Mall regarding your ${booking.phoneModel} (${booking.phoneColor}, ${booking.phoneStorage}) booking dated ${booking.bookingDate}. Current status: ${booking.status}.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

function updateWhatsAppPreview() {
  const raw = phoneNumberInput.value.trim();
  const normalized = normalizeWhatsAppPhone(raw);
  if (!normalized) {
    waPreviewText.textContent = 'Enter phone number above';
    return;
  }
  waPreviewText.textContent = `https://wa.me/${normalized}?text=...`;
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'pending pickup':
      return 'status-badge status-pending-pickup';
    case 'cancelled':
      return 'status-badge status-cancelled';
    case 'no answer':
      return 'status-badge status-no-answer';
    case 'waiting stock':
    default:
      return 'status-badge status-waiting-stock';
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

function updateStats() {
  statTotal.textContent = bookings.length;
  statPending.textContent = bookings.filter((b) => b.status === 'pending pickup').length;
  statCancelled.textContent = bookings.filter((b) => b.status === 'cancelled').length;
  statNoAnswer.textContent = bookings.filter((b) => b.status === 'no answer').length;
  statWaiting.textContent = bookings.filter((b) => b.status === 'waiting stock').length;
}

function getFilteredBookings() {
  const q = searchInput.value.trim().toLowerCase();
  const statusFilter = filterStatus.value;
  const modelFilter = filterModel.value;

  return bookings.filter((item) => {
    if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
    if (modelFilter !== 'ALL' && item.phoneModel !== modelFilter) return false;
    if (!q) return true;

    const hay = [
      item.bookingDate,
      item.customerName,
      item.phoneModel,
      item.phoneColor,
      item.phoneStorage,
      item.phoneNumber,
      item.status
    ]
      .join(' ')
      .toLowerCase();

    return hay.includes(q);
  });
}

function renderTable() {
  updateStats();
  const filtered = getFilteredBookings();
  bookingTableBody.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  filtered.forEach((item) => {
    const tr = document.createElement('tr');
    const waUrl = buildWhatsAppUrl(item);

    const waCellHtml = waUrl
      ? `<a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="wa-link">WhatsApp</a>`
      : `<span class="wa-link disabled">No Number</span>`;

    tr.innerHTML = `
      <td>${escapeHtml(item.bookingDate)}</td>
      <td><strong>${escapeHtml(item.customerName)}</strong></td>
      <td>${escapeHtml(item.phoneModel)}</td>
      <td>${escapeHtml(item.phoneColor)}</td>
      <td>${escapeHtml(item.phoneStorage)}</td>
      <td>${escapeHtml(item.phoneNumber)}</td>
      <td><span class="${getStatusBadgeClass(item.status)}">${escapeHtml(item.status)}</span></td>
      <td>${waCellHtml}</td>
      <td>
        <div class="row-actions">
          <button type="button" class="btn btn-sm btn-edit" data-action="edit" data-id="${escapeHtml(item.id)}">Edit</button>
          <button type="button" class="btn btn-sm btn-delete" data-action="delete" data-id="${escapeHtml(item.id)}">Delete</button>
        </div>
      </td>
    `;

    bookingTableBody.appendChild(tr);
  });
}

function resetFormState() {
  editingIdInput.value = '';
  formTitle.textContent = 'New Customer Booking';
  submitBtn.textContent = 'Save Booking';
  cancelEditBtn.classList.add('hidden');
  bookingForm.reset();
  bookingDateInput.value = getTodayISO();
  phoneModelInput.value = 'iPhone 18 Pro';
  phoneColorInput.value = 'Burgundy';
  phoneStorageInput.value = '256GB';
  bookingStatusInput.value = 'pending pickup';
  updateWhatsAppPreview();
}

function startEditBooking(id) {
  const target = bookings.find((b) => b.id === id);
  if (!target) return;

  editingIdInput.value = target.id;
  bookingDateInput.value = target.bookingDate;
  customerNameInput.value = target.customerName;
  phoneModelInput.value = target.phoneModel;
  phoneColorInput.value = target.phoneColor;
  phoneStorageInput.value = target.phoneStorage;
  phoneNumberInput.value = target.phoneNumber;
  bookingStatusInput.value = target.status;

  formTitle.textContent = `Editing Booking: ${target.customerName}`;
  submitBtn.textContent = 'Update Booking';
  cancelEditBtn.classList.remove('hidden');
  updateWhatsAppPreview();
  customerNameInput.focus();
}

function deleteBooking(id) {
  const target = bookings.find((b) => b.id === id);
  if (!target) return;
  const confirmed = window.confirm(`Delete booking for "${target.customerName}" (${target.phoneModel})?`);
  if (!confirmed) return;

  bookings = bookings.filter((b) => b.id !== id);
  saveBookings();

  if (editingIdInput.value === id) {
    resetFormState();
  }
  renderTable();
}

bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const payload = {
    bookingDate: bookingDateInput.value,
    customerName: customerNameInput.value.trim(),
    phoneModel: phoneModelInput.value,
    phoneColor: phoneColorInput.value,
    phoneStorage: phoneStorageInput.value,
    phoneNumber: phoneNumberInput.value.trim(),
    status: bookingStatusInput.value
  };

  if (!payload.bookingDate || !payload.customerName || !payload.phoneNumber) {
    alert('Please fill in Date, Customer Name, and Phone Number.');
    return;
  }

  const existingId = editingIdInput.value;
  if (existingId) {
    bookings = bookings.map((item) =>
      item.id === existingId ? { ...item, ...payload } : item
    );
  } else {
    const newEntry = {
      id: 'bk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      ...payload
    };
    bookings.unshift(newEntry);
  }

  saveBookings();
  renderTable();
  resetFormState();
});

resetFormBtn.addEventListener('click', (e) => {
  e.preventDefault();
  resetFormState();
});

cancelEditBtn.addEventListener('click', () => {
  resetFormState();
});

phoneNumberInput.addEventListener('input', updateWhatsAppPreview);
customerNameInput.addEventListener('input', updateWhatsAppPreview);
phoneModelInput.addEventListener('change', updateWhatsAppPreview);
phoneColorInput.addEventListener('change', updateWhatsAppPreview);
phoneStorageInput.addEventListener('change', updateWhatsAppPreview);
bookingStatusInput.addEventListener('change', updateWhatsAppPreview);

searchInput.addEventListener('input', renderTable);
filterStatus.addEventListener('change', renderTable);
filterModel.addEventListener('change', renderTable);

bookingTableBody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = btn.getAttribute('data-id');
  if (action === 'edit') {
    startEditBooking(id);
  } else if (action === 'delete') {
    deleteBooking(id);
  }
});

exportCsvBtn.addEventListener('click', () => {
  if (bookings.length === 0) {
    alert('No bookings to export.');
    return;
  }

  const headers = [
    'Date',
    'Name',
    'Phone Model',
    'Color',
    'Storage',
    'Phone Number',
    'Status',
    'WhatsApp Link'
  ];

  const rows = bookings.map((b) => [
    b.bookingDate,
    b.customerName,
    b.phoneModel,
    b.phoneColor,
    b.phoneStorage,
    b.phoneNumber,
    b.status,
    buildWhatsAppUrl(b)
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yes-queensbay-iphone18-bookings-${getTodayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

clearAllBtn.addEventListener('click', () => {
  if (bookings.length === 0) return;
  const ok = window.confirm('Are you sure you want to delete ALL saved bookings on this device?');
  if (!ok) return;
  bookings = [];
  saveBookings();
  resetFormState();
  renderTable();
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});

window.addEventListener('appinstalled', () => {
  installBtn.classList.add('hidden');
  deferredPrompt = null;
});

function updateNetworkBadge() {
  if (navigator.onLine) {
    offlineBadge.textContent = 'Online & Offline Ready';
    offlineBadge.classList.remove('is-offline');
  } else {
    offlineBadge.textContent = 'Offline Mode (Local Data)';
    offlineBadge.classList.add('is-offline');
  }
}

window.addEventListener('online', updateNetworkBadge);
window.addEventListener('offline', updateNetworkBadge);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.error('ServiceWorker registration failed:', err);
    });
  });
}

loadBookings();
resetFormState();
updateNetworkBadge();
renderTable();
