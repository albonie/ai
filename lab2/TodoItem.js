class TodoItem {
    constructor(value, date) {
        this.value = value;
        this.date = date;
    }
}

let todoItems = [];

function loadFromStorage() {
    const stored = localStorage.getItem('todoItems');
    if (stored) {
        todoItems = JSON.parse(stored);
    }
}

function saveToStorage() {
    localStorage.setItem('todoItems', JSON.stringify(todoItems));
}

function validateTodo(value, date) {
    if (value.length < 3) {
        return 'Zadanie musi mieć co najmniej 3 znaki';
    }

    if (value.length > 255) {
        return 'Zadanie nie może mieć więcej niż 255 znaków';
    }

    if (date) {
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate <= today) {
            return 'Data musi być w przyszłości';
        }
    }

    return null;
}

function highlightText(text, searchTerm) {
    if (!searchTerm || searchTerm.length < 2) {
        return text + " ";
    }

    const regex = new RegExp('(' + searchTerm + ')', 'gi');
    return text.replace(regex, '<mark>$1</mark>') + " ";
}

function renderList() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value;
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';

    let filteredItems = todoItems;
    if (searchTerm.length >= 2) {
        filteredItems = todoItems.filter(item =>
            item.value.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    filteredItems.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'todo-item';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'todo-content';

        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        textSpan.innerHTML = highlightText(item.value, searchTerm);
        textSpan.onclick = function() {
            this.contentEditable = 'true';
            this.focus();
        };
        textSpan.onblur = function() {
            this.contentEditable = 'false';
            const newValue = this.textContent;
            const error = validateTodo(newValue, item.date);
            if (error) {
                alert(error);
                renderList();
                return;
            }

            const originalIndex = todoItems.findIndex(t => t === item);
            todoItems[originalIndex].value = newValue;
            saveToStorage();
            renderList();
        };

        contentDiv.appendChild(textSpan);

        if (item.date) {
            const dateSpan = document.createElement('span');
            dateSpan.className = 'todo-date';
            const dateObj = new Date(item.date);
            dateSpan.textContent = dateObj.toLocaleDateString('pl-PL');

            dateSpan.onclick = function(e) {
                e.stopPropagation();
                const dateInput = document.createElement('input');
                dateInput.type = 'date';
                dateInput.value = item.date;
                dateInput.className = 'todo-date-edit';

                dateInput.onblur = function() {
                    const newDate = this.value;
                    if (newDate) {
                        const error = validateTodo(item.value, newDate);
                        if (error) {
                            alert(error);
                            renderList();
                            return;
                        }
                        const originalIndex = todoItems.findIndex(t => t === item);
                        todoItems[originalIndex].date = newDate;
                        saveToStorage();
                    }
                    renderList();
                };

                dateInput.onchange = function() {
                    this.blur();
                };

                dateSpan.replaceWith(dateInput);
                dateInput.focus();
            };

            contentDiv.appendChild(dateSpan);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'Usuń';
        deleteBtn.onclick = function() {
            const originalIndex = todoItems.findIndex(t => t === item);
            todoItems.splice(originalIndex, 1);
            saveToStorage();
            renderList();
        };

        li.appendChild(contentDiv);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
    });
}

function addTodo() {
    const input = document.getElementById('newTodoInput');
    const dateInput = document.getElementById('newTodoDate');
    const errorDiv = document.getElementById('errorMessage');

    const value = input.value.trim();
    const date = dateInput.value;

    const error = validateTodo(value, date);
    if (error) {
        errorDiv.textContent = error;
        return;
    }

    const newTodo = new TodoItem(value, date);
    todoItems.push(newTodo);
    saveToStorage();

    input.value = '';
    dateInput.value = '';
    errorDiv.textContent = '';
    renderList();
}

function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    searchInput.oninput = function() {
        renderList();
    };
}

function setupAddButton() {
    const addBtn = document.getElementById('addBtn');
    addBtn.onclick = function() {
        addTodo();
    };
}

function init() {
    loadFromStorage();
    setupSearch();
    setupAddButton();
    renderList();
}

window.onload = function() {
    init();
};
