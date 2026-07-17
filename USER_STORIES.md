# FocusList — User Stories & Requirements (for AI test-case generation)

Use this document as the prompt context for generating test cases with an AI tool
(e.g. paste it into OpenAI Codex / Copilot Chat and ask it to write Jest tests for
`src/taskUtils.js` based on these stories).

## Functional requirements

1. **Add a task** — As a user, I want to add a task with text, a category, and an
   optional due date, so that I can track what I need to do.
   - Task text must not be empty after trimming whitespace.
   - Task text must not exceed 120 characters.
   - If no category is given (or an invalid one), the task should default to "General".
   - A due date is optional; tasks without one should still work normally.
   - Each created task must have a unique `id` and a `completed` status of `false`.

2. **Toggle completion** — As a user, I want to mark a task done, and undo that later,
   so I can track progress without losing the item.
   - Toggling completed must flip the current value (true → false, false → true).
   - Toggling must not mutate the original task object (returns a new one).

3. **Filter tasks** — As a user, I want to view All / Active / Completed tasks.
   - "active" returns only tasks where completed is false.
   - "completed" returns only tasks where completed is true.
   - "all" (or an unrecognized filter value) returns every task, unchanged in order.

4. **Sort tasks** — As a user, I want to sort by newest first, due date, or A–Z.
   - "alpha" sorts case-appropriately by task text.
   - "due" sorts ascending by due date, and tasks with no due date should be placed last.
   - "created" (or an unrecognized sort value) sorts newest-created first.
   - Sorting must not mutate the original array.

5. **Overdue detection** — As a user, I want overdue tasks visually flagged.
   - A task is overdue only if it has a due date earlier than "today" AND is not completed.
   - A completed task is never considered overdue, even if its due date has passed.
   - A task with no due date is never considered overdue.

6. **Remaining count** — As a user, I want to see how many tasks are left.
   - Should count only tasks where completed is false.
   - Should return 0 for an empty list.

## Edge cases to cover

- Adding a task with only whitespace as text (e.g. `"   "`) should be rejected.
- Adding a task with exactly 120 characters should succeed; 121+ should fail.
- Toggling a task twice should return it to its original completed state.
- Sorting or filtering an empty array should return an empty array, not throw.
- Passing a non-array to `filterTasks` / `sortTasks` should not crash the app.
- Two tasks with the same due date should retain a stable relative order when sorted by due date.

## Error handling

- `createTask` should throw a clear, descriptive error when given invalid text
  (empty, too long, or non-string), so the calling code can catch it and keep the
  input focused instead of silently creating a broken task.
