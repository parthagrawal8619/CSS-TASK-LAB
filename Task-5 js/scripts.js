const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const taskList = document.getElementById('task-list');
const taskCounter = document.getElementById('task-counter');
const filterBar = document.getElementById('filter-bar');
const themeToggle = document.getElementById('theme-toggle');
const clearCompletedButton = document.getElementById('clear-completed');

let tasks = loadTasks();
let currentFilter = 'all';

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem('focusboard_tasks'));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch (error) {
    console.error('Could not load saved tasks:', error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem('focusboard_tasks', JSON.stringify(tasks));
}

function saveTheme(theme) {
  localStorage.setItem('focusboard_theme', theme);
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('dark-theme', isDark);
  themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}

function updateCounter() {
  const left = tasks.filter(task => !task.completed).length;
  taskCounter.textContent = `${left} ${left === 1 ? 'task' : 'tasks'} remaining`;
}

function getVisibleTasks() {
  if (currentFilter === 'active') return tasks.filter(task => !task.completed);
  if (currentFilter === 'completed') return tasks.filter(task => task.completed);
  return tasks;
}

function createTaskElement(task) {
  const item = document.createElement('li');
  item.className = `task-item priority-${task.priority}${task.completed ? ' completed' : ''}`;

  const main = document.createElement('div');
  main.className = 'task-main';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark "${task.text}" as completed`);
  checkbox.addEventListener('change', () => toggleTask(task.id));

  const text = document.createElement('span');
  text.className = 'task-text';
  text.textContent = task.text;
  text.title = 'Double-click to edit';
  text.addEventListener('dblclick', () => startEditing(text, task));

  const badge = document.createElement('span');
  badge.className = `priority-badge ${task.priority}`;
  badge.textContent = task.priority;

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-btn';
  deleteButton.textContent = '×';
  deleteButton.setAttribute('aria-label', `Delete "${task.text}"`);
  deleteButton.addEventListener('click', () => deleteTask(task.id));

  main.append(checkbox, text);
  item.append(main, badge, deleteButton);
  return item;
}

function renderTasks() {
  taskList.replaceChildren();
  const visibleTasks = getVisibleTasks();

  if (visibleTasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = tasks.length === 0
      ? 'No tasks yet. Add your first task above!'
      : 'No tasks found for this filter.';
    taskList.appendChild(empty);
  } else {
    visibleTasks.forEach(task => taskList.appendChild(createTaskElement(task)));
  }

  updateCounter();
}

function addTask(text, priority) {
  const task = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    text,
    priority,
    completed: false
  };
  tasks.push(task);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function startEditing(textElement, task) {
  if (task.completed) return;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'edit-input';
  editInput.value = task.text;
  editInput.maxLength = 120;
  editInput.setAttribute('aria-label', 'Edit task');

  let finished = false;

  function finishEditing(save) {
    if (finished) return;
    finished = true;

    if (save) {
      const updatedText = editInput.value.trim();
      if (updatedText) {
        tasks = tasks.map(item =>
          item.id === task.id ? { ...item, text: updatedText } : item
        );
        saveTasks();
      }
    }
    renderTasks();
  }

  editInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') finishEditing(true);
    if (event.key === 'Escape') finishEditing(false);
  });
  editInput.addEventListener('blur', () => finishEditing(true));

  textElement.replaceWith(editInput);
  editInput.focus();
  editInput.select();
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  addTask(text, prioritySelect.value);
  taskForm.reset();
  prioritySelect.value = 'medium';
  taskInput.focus();
});

filterBar.addEventListener('click', event => {
  const button = event.target.closest('.filter-btn');
  if (!button) return;

  currentFilter = button.dataset.filter;
  filterBar.querySelectorAll('.filter-btn').forEach(filterButton => {
    filterButton.classList.toggle('active', filterButton === button);
  });
  renderTasks();
});

themeToggle.addEventListener('click', () => {
  const nextTheme = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
  applyTheme(nextTheme);
  saveTheme(nextTheme);
});

clearCompletedButton.addEventListener('click', () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

// Restore saved theme and render tasks on page load.
const savedTheme = localStorage.getItem('focusboard_theme') || 'light';
applyTheme(savedTheme);
renderTasks();
