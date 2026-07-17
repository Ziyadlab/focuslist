const {
  validateTaskText,
  createTask,
  toggleCompleted,
  filterTasks,
  sortTasks,
  isOverdue,
  remainingCount,
} = require('../src/taskUtils');

describe('validateTaskText', () => {
  test('trims valid task text', () => {
    expect(validateTaskText('  Write report  ')).toEqual({
      valid: true,
      text: 'Write report',
    });
  });

  test.each([
    [undefined, 'Task text must be a string.'],
    [null, 'Task text must be a string.'],
    [42, 'Task text must be a string.'],
    [{}, 'Task text must be a string.'],
    ['', 'Task text cannot be empty.'],
    ['   ', 'Task text cannot be empty.'],
  ])('rejects invalid text %#', (text, error) => {
    expect(validateTaskText(text)).toEqual({ valid: false, error });
  });

  test('accepts text containing exactly 120 characters', () => {
    const text = 'a'.repeat(120);
    expect(validateTaskText(text)).toEqual({ valid: true, text });
  });

  test('rejects text containing more than 120 characters after trimming', () => {
    expect(validateTaskText(`  ${'a'.repeat(121)}  `)).toEqual({
      valid: false,
      error: 'Task text cannot exceed 120 characters.',
    });
  });
});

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

  test('trims text and preserves an optional due date', () => {
    const task = createTask(
      { text: '  Study Jest  ', category: 'Study', due: '2026-08-01' },
      () => 'task-1',
      () => 2000
    );

    expect(task).toEqual({
      id: 'task-1',
      text: 'Study Jest',
      category: 'Study',
      due: '2026-08-01',
      completed: false,
      createdAt: 2000,
    });
  });

  test.each([undefined, '', 'Unknown'])(
    'defaults category %p to General',
    (category) => {
      expect(
        createTask(
          { text: 'A task', category },
          () => 1,
          () => 1000
        ).category
      ).toBe('General');
    }
  );

  test('uses a fresh id for each created task', () => {
    let nextId = 0;
    const idFn = () => ++nextId;

    const first = createTask({ text: 'First' }, idFn, () => 1000);
    const second = createTask({ text: 'Second' }, idFn, () => 1000);

    expect(first.id).not.toBe(second.id);
    expect([first.completed, second.completed]).toEqual([false, false]);
  });

  test('accepts text containing exactly 120 characters', () => {
    const text = 'a'.repeat(120);
    expect(createTask({ text }, () => 1, () => 1000).text).toBe(text);
  });

  test.each([
    [undefined, 'Task text must be a string.'],
    [null, 'Task text must be a string.'],
    [123, 'Task text must be a string.'],
    ['', 'Task text cannot be empty.'],
    ['   ', 'Task text cannot be empty.'],
    ['a'.repeat(121), 'Task text cannot exceed 120 characters.'],
  ])('throws a descriptive error for invalid text %#', (text, message) => {
    expect(() => createTask({ text })).toThrow(message);
  });
});

describe('toggleCompleted', () => {
  test.each([
    [false, true],
    [true, false],
  ])('flips completed from %p to %p', (completed, expected) => {
    expect(toggleCompleted({ id: 1, completed }).completed).toBe(expected);
  });

  test('returns a new object without mutating the original task', () => {
    const original = { id: 1, text: 'Test', completed: false };
    const toggled = toggleCompleted(original);

    expect(toggled).not.toBe(original);
    expect(original.completed).toBe(false);
    expect(toggled).toEqual({ id: 1, text: 'Test', completed: true });
  });

  test('toggling twice restores the original completed state', () => {
    const task = { id: 1, completed: false };
    expect(toggleCompleted(toggleCompleted(task)).completed).toBe(false);
  });

  test.each([undefined, null, false])(
    'throws for invalid task value %p',
    (task) => {
      expect(() => toggleCompleted(task)).toThrow(
        'toggleCompleted requires a task object.'
      );
    }
  );
});

describe('filterTasks', () => {
  const tasks = [
    { id: 1, completed: false },
    { id: 2, completed: true },
    { id: 3, completed: false },
  ];

  test('returns only active tasks', () => {
    expect(filterTasks(tasks, 'active')).toEqual([tasks[0], tasks[2]]);
  });

  test('returns only completed tasks', () => {
    expect(filterTasks(tasks, 'completed')).toEqual([tasks[1]]);
  });

  test.each(['all', 'unknown', undefined])(
    'returns every task in the original order for filter %p',
    (filter) => {
      expect(filterTasks(tasks, filter)).toEqual(tasks);
    }
  );

  test('returns a new array without mutating the original list', () => {
    const result = filterTasks(tasks, 'all');

    expect(result).not.toBe(tasks);
    expect(tasks.map((task) => task.id)).toEqual([1, 2, 3]);
  });

  test('returns an empty array for an empty list', () => {
    expect(filterTasks([], 'active')).toEqual([]);
  });

  test.each([undefined, null, {}, 'not an array'])(
    'returns an empty array for non-array input %p',
    (input) => {
      expect(filterTasks(input, 'all')).toEqual([]);
    }
  );
});

describe('sortTasks', () => {
  const tasks = [
    { id: 1, text: 'banana', due: null, createdAt: 100 },
    { id: 2, text: 'Apple', due: '2026-08-02', createdAt: 300 },
    { id: 3, text: 'cherry', due: '2026-08-01', createdAt: 200 },
  ];

  test('sorts task text alphabetically in a case-appropriate way', () => {
    expect(sortTasks(tasks, 'alpha').map((task) => task.id)).toEqual([
      2, 1, 3,
    ]);
  });

  test('sorts due dates ascending and places tasks without due dates last', () => {
    expect(sortTasks(tasks, 'due').map((task) => task.id)).toEqual([3, 2, 1]);
  });

  test('retains relative order for tasks with the same due date', () => {
    const sameDueDate = [
      { id: 1, text: 'First', due: '2026-08-01', createdAt: 300 },
      { id: 2, text: 'Second', due: '2026-08-01', createdAt: 200 },
      { id: 3, text: 'Third', due: '2026-08-02', createdAt: 100 },
    ];

    expect(sortTasks(sameDueDate, 'due').map((task) => task.id)).toEqual([
      1, 2, 3,
    ]);
  });

  test.each(['created', 'unknown', undefined])(
    'sorts newest-created first for mode %p',
    (mode) => {
      expect(sortTasks(tasks, mode).map((task) => task.id)).toEqual([2, 3, 1]);
    }
  );

  test.each(['alpha', 'due', 'created'])(
    'does not mutate the original array when sorting by %s',
    (mode) => {
      const originalOrder = tasks.map((task) => task.id);
      const result = sortTasks(tasks, mode);

      expect(result).not.toBe(tasks);
      expect(tasks.map((task) => task.id)).toEqual(originalOrder);
    }
  );

  test('returns an empty array for an empty list', () => {
    expect(sortTasks([], 'due')).toEqual([]);
  });

  test.each([undefined, null, {}, 'not an array'])(
    'returns an empty array for non-array input %p',
    (input) => {
      expect(sortTasks(input, 'created')).toEqual([]);
    }
  );
});

describe('isOverdue', () => {
  const today = '2026-07-17';

  test('returns true for an incomplete task due before today', () => {
    expect(
      isOverdue({ due: '2026-07-16', completed: false }, today)
    ).toBe(true);
  });

  test('returns false when the due date is today or later', () => {
    expect(
      isOverdue({ due: '2026-07-17', completed: false }, today)
    ).toBe(false);
    expect(
      isOverdue({ due: '2026-07-18', completed: false }, today)
    ).toBe(false);
  });

  test('returns false for a completed task with a past due date', () => {
    expect(
      isOverdue({ due: '2026-07-16', completed: true }, today)
    ).toBe(false);
  });

  test('returns false for a task without a due date', () => {
    expect(isOverdue({ due: null, completed: false }, today)).toBe(false);
  });

  test.each([undefined, null])('returns false for task value %p', (task) => {
    expect(isOverdue(task, today)).toBe(false);
  });
});

describe('remainingCount', () => {
  test('counts only incomplete tasks', () => {
    const tasks = [
      { completed: false },
      { completed: true },
      { completed: false },
    ];

    expect(remainingCount(tasks)).toBe(2);
  });

  test('returns zero for an empty list', () => {
    expect(remainingCount([])).toBe(0);
  });

  test.each([undefined, null, {}, 'not an array'])(
    'returns zero for non-array input %p',
    (input) => {
      expect(remainingCount(input)).toBe(0);
    }
  );
});
