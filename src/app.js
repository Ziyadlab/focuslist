/* app.js - DOM wiring for FocusList. Business logic lives in taskUtils.js so it stays unit-testable. */
(function () {
  const {
    createTask,
    toggleCompleted,
    filterTasks,
    sortTasks,
    isOverdue,
  } = window.TaskUtils;

  const STORAGE_KEY = 'focuslist.tasks';
  let tasks = loadTasks();
  let currentFilter = 'all';

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.error('Failed to load tasks, resetting storage.', err);
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function addTask() {
    const input = document.getElementById('taskInput');
    const category = document.getElementById('categoryInput').value;
    const due = document.getElementById('dueInput').value;

    try {
      const task = createTask({ text: input.value, category, due: due || null });
      tasks.push(task);
      input.value = '';
      document.getElementById('dueInput').value = '';
      saveTasks();
      renderTasks();
    } catch (err) {
      input.focus();
    }
  }

  function toggleTask(id) {
    tasks = tasks.map((t) => (t.id === id ? toggleCompleted(t) : t));
    saveTasks();
    renderTasks();
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
  }

  function getVisibleTasks() {
    const sortMode = document.getElementById('sortSelect').value;
    return sortTasks(filterTasks(tasks, currentFilter), sortMode);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderTasks() {
    const list = document.getElementById('taskList');
    const visible = getVisibleTasks();
    list.innerHTML = '';

    if (visible.length === 0) {
      list.innerHTML = '<div class="empty-state">Nothing here yet. Add a task above.</div>';
      return;
    }

    visible.forEach((task) => {
      const li = document.createElement('li');
      li.className = task.completed ? 'completed' : '';
      const dueLabel = task.due
        ? `<span class="${isOverdue(task) ? 'overdue' : ''}">Due ${task.due}</span>`
        : '';

      li.innerHTML = `
        <div class="task-main">
          <div class="task-text">${escapeHtml(task.text)}</div>
          <div class="task-meta">
            <span class="category-tag">${escapeHtml(task.category)}</span>${dueLabel}
          </div>
        </div>
        <div class="row-actions">
          <button class="secondary" data-action="toggle" data-id="${task.id}">
            ${task.completed ? 'Undo' : 'Done'}
          </button>
          <button class="danger-ghost" data-action="delete" data-id="${task.id}">Delete</button>
        </div>
      `;
      list.appendChild(li);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('filterBar').addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON') return;
      currentFilter = e.target.dataset.filter;
      document.querySelectorAll('#filterBar button').forEach((b) => b.classList.remove('active'));
      e.target.classList.add('active');
      renderTasks();
    });

    document.getElementById('taskInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTask();
    });

    document.getElementById('sortSelect').addEventListener('change', renderTasks);

    document.getElementById('taskList').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === 'toggle') toggleTask(id);
      if (btn.dataset.action === 'delete') deleteTask(id);
    });

    document.getElementById('addBtn').addEventListener('click', addTask);

    renderTasks();
  });
})();
