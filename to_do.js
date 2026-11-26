
    const STORAGE_KEY = "little-by-little-tasks";
    const examples = [
      { id: 1, text: "Take a proper lunch break", completed: false },
      { id: 2, text: "Send the note I've been meaning to write", completed: true },
      { id: 3, text: "Put fresh sheets on the bed", completed: false }
    ];

    let tasks = loadTasks();
    let currentFilter = "all";

    const list = document.querySelector("#task-list");
    const form = document.querySelector("#add-form");
    const input = document.querySelector("#new-task");
    const remaining = document.querySelector("#remaining");
    const clearButton = document.querySelector("#clear-completed");
    const filters = [...document.querySelectorAll(".filter")];

    function loadTasks() {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) return examples;

      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new TypeError("Saved tasks must be a list.");
      return parsed;
    }

    function saveTasks() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    function render() {
      const visibleTasks = tasks.filter(task =>
        currentFilter === "all" ||
        (currentFilter === "active" && !task.completed) ||
        (currentFilter === "completed" && task.completed)
      );

      list.replaceChildren();
      if (visibleTasks.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = tasks.length === 0 ? "A clear list. Add your first task above." : "Nothing in this view just yet.";
        list.append(empty);
      } else {
        for (const task of visibleTasks) list.append(createTaskRow(task));
      }

      const count = tasks.filter(task => !task.completed).length;
      remaining.textContent = `${count} ${count === 1 ? "task" : "tasks"} left`;
      clearButton.hidden = !tasks.some(task => task.completed);
    }

    function createTaskRow(task) {
      const row = document.createElement("li");
      row.className = `task${task.completed ? " completed" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.className = "toggle";
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute("aria-label", `Mark "${task.text}" ${task.completed ? "open" : "done"}`);
      checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;
        saveTasks();
        render();
      });

      const label = document.createElement("span");
      label.className = "task-label";
      label.textContent = task.text;

      const remove = document.createElement("button");
      remove.className = "delete";
      remove.type = "button";
      remove.setAttribute("aria-label", `Delete "${task.text}"`);
      remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
      remove.addEventListener("click", () => {
        tasks = tasks.filter(item => item.id !== task.id);
        saveTasks();
        render();
      });

      row.append(checkbox, label, remove);
      return row;
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      tasks.unshift({ id: crypto.randomUUID(), text, completed: false });
      input.value = "";
      saveTasks();
      render();
      input.focus();
    });

    filters.forEach(button => {
      button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        filters.forEach(filter => {
          const selected = filter === button;
          filter.classList.toggle("active", selected);
          filter.setAttribute("aria-pressed", String(selected));
        });
        render();
      });
    });

    clearButton.addEventListener("click", () => {
      tasks = tasks.filter(task => !task.completed);
      saveTasks();
      render();
    });

    render();