/**
 * taskUtils.js
 * Pure, framework-free task logic extracted from the FocusList app so it can
 * be unit tested with Jest independently of the DOM.
 *
 * Works both as a browser <script> (attaches to window.TaskUtils) and as a
 * CommonJS module for Node / Jest.
 */
(function (root, factory) {
  const mod = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mod;
  } else {
    root.TaskUtils = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const VALID_CATEGORIES = ['General', 'Work', 'Study', 'Personal'];

  /**
   * Validates raw task input text.
   * Returns { valid: boolean, error?: string, text?: string }
   */
  function validateTaskText(rawText) {
    if (typeof rawText !== 'string') {
      return { valid: false, error: 'Task text must be a string.' };
    }
    const text = rawText.trim();
    if (text.length === 0) {
      return { valid: false, error: 'Task text cannot be empty.' };
    }
    if (text.length > 120) {
      return { valid: false, error: 'Task text cannot exceed 120 characters.' };
    }
    return { valid: true, text };
  }

  /**
   * Creates a new task object. Throws if the text is invalid.
   * `idFn` and `nowFn` are injectable for deterministic testing.
   */
  function createTask({ text, category, due } = {}, idFn = Date.now, nowFn = Date.now) {
    const validation = validateTaskText(text);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    const safeCategory = VALID_CATEGORIES.includes(category) ? category : 'General';
    return {
      id: idFn(),
      text: validation.text,
      category: safeCategory,
      due: due || null,
      completed: false,
      createdAt: nowFn(),
    };
  }

  /** Returns a NEW task object with completed flipped (does not mutate input). */
  function toggleCompleted(task) {
    if (!task || typeof task !== 'object') {
      throw new Error('toggleCompleted requires a task object.');
    }
    return { ...task, completed: !task.completed };
  }

  /** Filters a task list by 'all' | 'active' | 'completed'. Unknown filters fall back to 'all'. */
  function filterTasks(tasks, filter) {
    if (!Array.isArray(tasks)) return [];
    switch (filter) {
      case 'active':
        return tasks.filter((t) => !t.completed);
      case 'completed':
        return tasks.filter((t) => t.completed);
      case 'all':
      default:
        return tasks.slice();
    }
  }

  /** Sorts a task list by 'created' | 'due' | 'alpha'. Does not mutate input. Unknown modes fall back to 'created'. */
  function sortTasks(tasks, mode) {
    if (!Array.isArray(tasks)) return [];
    const copy = tasks.slice();
    if (mode === 'alpha') {
      return copy.sort((a, b) => a.text.localeCompare(b.text));
    }
    if (mode === 'due') {
      return copy.sort((a, b) => {
        if (!a.due && !b.due) return 0;
        if (!a.due) return 1;
        if (!b.due) return -1;
        return a.due.localeCompare(b.due);
      });
    }
    // default: newest first
    return copy.sort((a, b) => b.createdAt - a.createdAt);
  }

  /** Returns true if a task has a due date in the past and is not completed. */
  function isOverdue(task, todayStr = new Date().toISOString().slice(0, 10)) {
    if (!task || !task.due || task.completed) return false;
    return task.due < todayStr;
  }

  /** Returns the number of tasks that are not completed. */
  function remainingCount(tasks) {
    if (!Array.isArray(tasks)) return 0;
    return tasks.filter((t) => !t.completed).length;
  }

  return {
    VALID_CATEGORIES,
    validateTaskText,
    createTask,
    toggleCompleted,
    filterTasks,
    sortTasks,
    isOverdue,
    remainingCount,
  };
});
