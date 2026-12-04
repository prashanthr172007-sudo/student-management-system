'use strict';

const STORAGE_KEY = 'student-management-system.students.v1';
const UPDATES_STORAGE_KEY = 'student-management-system.updates.v1';
const AVAILABLE_COURSES = 6;
const MAX_UPDATES = 6;

const studentForm = document.getElementById('student-form');
const studentList = document.getElementById('student-list');
const studentSearch = document.getElementById('student-search');
const emptyState = document.getElementById('empty-state');
const editingIdInput = document.getElementById('editing-id');
const submitButton = document.getElementById('submit-button');
const cancelEditButton = document.getElementById('cancel-edit');
const toast = document.getElementById('toast');
const latestUpdatesList = document.getElementById('latest-updates-list');
const updatesCountBadge = document.getElementById('updates-count');
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const menuToggle = document.getElementById('menu-toggle');
let students = loadStudents();
let studentUpdates = loadUpdates();
let toastTimeout;

function loadStudents() {
  try {
    const savedStudents = localStorage.getItem(STORAGE_KEY);
    if (!savedStudents) return [];

    const parsedStudents = JSON.parse(savedStudents);
    if (!Array.isArray(parsedStudents)) throw new Error('Saved student data is not a list.');

    return parsedStudents.filter((student) =>
      student &&
      typeof student.id === 'string' &&
      typeof student.name === 'string' &&
      typeof student.studentId === 'string' &&
      typeof student.email === 'string' &&
      typeof student.course === 'string' &&
      typeof student.year === 'string'
    );
  } catch (error) {
    console.error('Unable to load saved student records:', error);
    showToast('Saved records could not be loaded. Check browser storage and refresh.', true);
    return [];
  }
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    return true;
  } catch (error) {
    console.error('Unable to save student records:', error);
    showToast('Could not save changes. Check that browser storage is available.', true);
    return false;
  }
}

function loadUpdates() {
  try {
    const savedUpdates = localStorage.getItem(UPDATES_STORAGE_KEY);
    if (!savedUpdates) return [];

    const parsedUpdates = JSON.parse(savedUpdates);
    if (!Array.isArray(parsedUpdates)) return [];

    return parsedUpdates.filter((item) =>
      item &&
      typeof item.type === 'string' &&
      typeof item.title === 'string' &&
      typeof item.description === 'string' &&
      typeof item.meta === 'string' &&
      typeof item.timestamp === 'string'
    ).slice(0, MAX_UPDATES);
  } catch (error) {
    console.error('Unable to load student updates:', error);
    return [];
  }
}

function saveUpdates() {
  try {
    localStorage.setItem(UPDATES_STORAGE_KEY, JSON.stringify(studentUpdates));
  } catch (error) {
    console.error('Unable to save student updates:', error);
  }
}

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  return parts.slice(0, 2).map((part) => part.charAt(0)).join('');
}

function formatUpdateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

function recordStudentUpdate(type, student) {
  const labels = {
    added: `Enrolled in ${student.course} · ${student.year}`,
    updated: `Profile updated for ${student.course} · ${student.year}`,
    deleted: `Removed from ${student.course} (${student.year})`
  };

  const entry = {
    type,
    title: student.name,
    description: labels[type] || `${student.course} · ${student.year}`,
    meta: student.studentId,
    initials: getInitials(student.name),
    timestamp: new Date().toISOString()
  };

  studentUpdates = [entry, ...studentUpdates].slice(0, MAX_UPDATES);
  saveUpdates();
}

function getDisplayUpdates() {
  if (studentUpdates.length > 0) return studentUpdates;

  if (students.length > 0) {
    return students.slice(-MAX_UPDATES).reverse().map((student) => ({
      type: 'added',
      title: student.name,
      description: `Enrolled in ${student.course} · ${student.year}`,
      meta: student.studentId,
      initials: getInitials(student.name),
      timestamp: ''
    }));
  }

  return [
    {
      type: 'info',
      title: 'Welcome to the Student Portal',
      description: 'Add your first student record below to begin tracking enrollment updates here.',
      meta: 'Getting started',
      initials: 'SM',
      timestamp: ''
    },
    {
      type: 'added',
      title: '6 Academic Programs Ready',
      description: 'Computer Science, IT, Business, Data Science, Engineering, and Psychology are active.',
      meta: 'Course catalog',
      initials: '6C',
      timestamp: ''
    },
    {
      type: 'updated',
      title: 'Auto-Save Enabled',
      description: 'New additions, profile edits, and deletions update your dashboard and records instantly.',
      meta: 'Local storage',
      initials: 'OK',
      timestamp: ''
    }
  ];
}

function renderLatestUpdates() {
  if (!latestUpdatesList) return;

  const updatesToShow = getDisplayUpdates();
  const tagLabels = {
    added: 'New Enrollment',
    updated: 'Record Updated',
    deleted: 'Record Removed',
    info: 'Portal Status'
  };

  latestUpdatesList.replaceChildren();

  updatesToShow.forEach((item) => {
    const type = tagLabels[item.type] ? item.type : 'info';
    const card = document.createElement('article');
    card.className = 'update-card';

    const top = document.createElement('div');
    top.className = 'update-card-top';

    const tag = document.createElement('span');
    tag.className = `update-tag update-tag-${type}`;
    tag.textContent = tagLabels[type];

    const time = document.createElement('span');
    time.className = 'update-time';
    time.textContent = item.timestamp ? formatUpdateTime(item.timestamp) : 'Active';

    top.append(tag, time);

    const body = document.createElement('div');
    body.className = 'update-body';

    const avatar = document.createElement('span');
    avatar.className = `update-avatar avatar-${type}`;
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = item.initials || getInitials(item.title);

    const info = document.createElement('div');
    info.className = 'update-info';

    const heading = document.createElement('h3');
    heading.textContent = item.title;

    const description = document.createElement('p');
    description.textContent = item.description;

    info.append(heading, description);
    body.append(avatar, info);

    const meta = document.createElement('div');
    meta.className = 'update-meta';

    const chip = document.createElement('span');
    chip.className = 'update-chip';
    chip.textContent = item.meta;

    const source = document.createElement('span');
    source.textContent = studentUpdates.length > 0
      ? 'Recent activity'
      : (students.length > 0 ? 'Current record' : 'Dashboard highlight');

    meta.append(chip, source);
    card.append(top, body, meta);
    latestUpdatesList.append(card);
  });

  if (updatesCountBadge) {
    updatesCountBadge.textContent = studentUpdates.length > 0
      ? `${studentUpdates.length} recent ${studentUpdates.length === 1 ? 'update' : 'updates'}`
      : 'Live feed';
  }
}

function showToast(message, isError) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.toggle('error', Boolean(isError));
  toast.classList.add('visible');
  toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 3200);
}

function updateDashboard() {
  document.getElementById('total-students').textContent = String(students.length);
  document.getElementById('total-courses').textContent = String(AVAILABLE_COURSES);
  document.getElementById('active-students').textContent = String(students.length);
  renderLatestUpdates();
}

function createCell(text, className) {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  cell.textContent = text;
  return cell;
}

function createActionButton(label, className, iconPath, studentId) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `action-button ${className}`;
  button.setAttribute('aria-label', `${label} student`);
  button.dataset.action = className;
  button.dataset.id = studentId;

  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', iconPath);
  icon.append(path);
  button.append(icon);
  return button;
}

function renderStudents() {
  const query = studentSearch.value.trim().toLocaleLowerCase();
  const filteredStudents = students.filter((student) =>
    student.name.toLocaleLowerCase().includes(query) ||
    student.studentId.toLocaleLowerCase().includes(query)
  );
  studentList.replaceChildren();

  filteredStudents.forEach((student) => {
    const row = document.createElement('tr');
    const nameCell = document.createElement('td');
    const studentIdentity = document.createElement('div');
    const avatar = document.createElement('span');
    const details = document.createElement('span');
    const name = document.createElement('strong');

    studentIdentity.className = 'student-cell';
    avatar.className = 'student-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = student.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('');
    details.className = 'student-details';
    name.textContent = student.name;
    details.append(name);
    studentIdentity.append(avatar, details);
    nameCell.append(studentIdentity);
    row.append(nameCell);

    const idCell = createCell('', '');
    const idBadge = document.createElement('span');
    idBadge.className = 'id-badge';
    idBadge.textContent = student.studentId;
    idCell.append(idBadge);
    row.append(idCell);
    row.append(createCell(student.course, 'course-cell'));
    row.append(createCell(student.year));
    row.append(createCell(student.email));

    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'action-buttons';
    actions.append(
      createActionButton('Edit', 'edit', 'm12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z', student.id),
      createActionButton('Delete', 'delete', 'M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6', student.id)
    );
    actionsCell.append(actions);
    row.append(actionsCell);
    studentList.append(row);
  });

  emptyState.classList.toggle('visible', filteredStudents.length === 0);
  document.getElementById('record-count').textContent =
    `${filteredStudents.length} ${filteredStudents.length === 1 ? 'student' : 'students'}${query ? ` found` : ''}`;
  updateDashboard();
}

function resetForm() {
  studentForm.reset();
  editingIdInput.value = '';
  document.getElementById('form-heading').textContent = 'Add a student';
  submitButton.innerHTML = '<span aria-hidden="true">+</span> Add Student';
  cancelEditButton.classList.add('hidden');
}

function startEditing(student) {
  document.getElementById('student-name').value = student.name;
  document.getElementById('student-id').value = student.studentId;
  document.getElementById('student-email').value = student.email;
  document.getElementById('student-course').value = student.course;
  document.getElementById('student-year').value = student.year;
  editingIdInput.value = student.id;
  document.getElementById('form-heading').textContent = 'Edit student';
  submitButton.textContent = 'Save changes';
  cancelEditButton.classList.remove('hidden');
  document.getElementById('add-student').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('student-name').focus({ preventScroll: true });
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('visible');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}

studentForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!studentForm.reportValidity()) return;

  const editingId = editingIdInput.value;
  const student = {
    id: editingId || (window.crypto && typeof window.crypto.randomUUID === 'function'
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`),
    name: document.getElementById('student-name').value.trim(),
    studentId: document.getElementById('student-id').value.trim(),
    email: document.getElementById('student-email').value.trim(),
    course: document.getElementById('student-course').value,
    year: document.getElementById('student-year').value
  };
  const duplicate = students.find((existing) =>
    existing.id !== editingId &&
    (existing.studentId.toLocaleLowerCase() === student.studentId.toLocaleLowerCase() ||
      existing.email.toLocaleLowerCase() === student.email.toLocaleLowerCase())
  );

  if (duplicate) {
    showToast('A student with this ID or email address already exists.', true);
    return;
  }

  const previousStudents = students;
  students = editingId
    ? students.map((existing) => existing.id === editingId ? student : existing)
    : [...students, student];

  if (!saveStudents()) {
    students = previousStudents;
    return;
  }

  recordStudentUpdate(editingId ? 'updated' : 'added', student);
  resetForm();
  renderStudents();
  showToast(editingId ? 'Student details updated.' : 'Student added successfully.');
});

studentList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const student = students.find((item) => item.id === button.dataset.id);
  if (!student) return;

  if (button.dataset.action === 'edit') {
    startEditing(student);
    return;
  }

  if (button.dataset.action === 'delete' && window.confirm(`Delete the record for ${student.name}?`)) {
    const previousStudents = students;
    students = students.filter((item) => item.id !== student.id);
    if (!saveStudents()) {
      students = previousStudents;
      return;
    }
    recordStudentUpdate('deleted', student);
    if (editingIdInput.value === student.id) resetForm();
    renderStudents();
    showToast('Student record deleted.');
  }
});

studentSearch.addEventListener('input', renderStudents);
cancelEditButton.addEventListener('click', resetForm);
menuToggle.addEventListener('click', () => {
  const isOpen = sidebar.classList.toggle('open');
  sidebarBackdrop.classList.toggle('visible', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});
sidebarBackdrop.addEventListener('click', closeSidebar);
document.querySelectorAll('.main-nav a, .brand, .welcome-action, .empty-state a').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (link.classList.contains('nav-link')) {
      document.querySelectorAll('.nav-link').forEach((navLink) => navLink.classList.remove('active'));
      link.classList.add('active');
    }
    closeSidebar();
    if (link.getAttribute('href') === '#add-student') {
      window.setTimeout(() => document.getElementById('student-name').focus({ preventScroll: true }), 350);
    }
  });
});

document.getElementById('today-label').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric'
}).format(new Date());

renderStudents();
