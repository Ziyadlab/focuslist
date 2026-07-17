/**
 * Test scaffold for src/taskUtils.js
 *
 * ONE example test is provided below to show the expected style and imports.
 * The rest of the test cases should be generated with an AI tool (this project
 * uses OpenAI Codex in VS Code) using USER_STORIES.md as the prompt context.
 *
 * Suggested Codex prompt:
 *   "Based on the user stories and edge cases in USER_STORIES.md, write Jest
 *    test cases for every exported function in src/taskUtils.js. Include
 *    functional cases, edge cases, and error handling cases."
 */

const {
  validateTaskText,
  createTask,
  toggleCompleted,
  filterTasks,
  sortTasks,
  isOverdue,
  remainingCount,
} = require('../src/taskUtils');

describe('createTask', () => {
  test('creates a task with expected shape and defaults', () => {
    const task = createTask(
      { text: 'Write report', category: 'Work' },
      () => 1,
      () => 1000
    );
    expect(task).toEqual({
      id: 1,
      text: 'Write report',
      category: 'Work',
      due: null,
      completed: false,
      createdAt: 1000,
    });
  });
});

// --- Generate the remaining test cases here using Codex ---
// Cover: validateTaskText, toggleCompleted, filterTasks, sortTasks,
// isOverdue, remainingCount — including the edge cases and error
// handling listed in USER_STORIES.md.

