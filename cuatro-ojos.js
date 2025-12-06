// Datos en memoria
let tasks = [];
let currentTaskIndex = null;
let currentEditIndex = null;
let currentEditType = null; // 'task' o 'subtask'

// Referencias DOM
const taskInput = document.getElementById('taskInput');
const addStartBtn = document.getElementById('addStartBtn');
const addEndBtn = document.getElementById('addEndBtn');
const removeStartBtn = document.getElementById('removeStartBtn');
const removeEndBtn = document.getElementById('removeEndBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');
const tasksContainer = document.getElementById('tasksContainer');
const emptyState = document.getElementById('emptyState');
const totalTasksEl = document.getElementById('totalTasks');
const totalSubtasksEl = document.getElementById('totalSubtasks');
const avgSubtasksEl = document.getElementById('avgSubtasks');
const memoryCountEl = document.getElementById('memoryCount');
const collapseAllBtn = document.getElementById('collapseAllBtn');
const expandAllBtn = document.getElementById('expandAllBtn');

// Modal elements
const subtaskModal = document.getElementById('subtaskModal');
const subtaskInput = document.getElementById('subtaskInput');
const cancelSubtaskBtn = document.getElementById('cancelSubtaskBtn');
const saveSubtaskBtn = document.getElementById('saveSubtaskBtn');

const editModal = document.getElementById('editModal');
const editInput = document.getElementById('editInput');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const saveEditBtn = document.getElementById('saveEditBtn');

// Función para actualizar estadísticas
function updateStats() {
  const totalTasks = tasks.length;
  const totalSubtasks = tasks.reduce((sum, task) => sum + task.subtasks.length, 0);
  const avgSubtasks = totalTasks > 0 ? (totalSubtasks / totalTasks).toFixed(1) : 0;

  totalTasksEl.textContent = totalTasks;
  totalSubtasksEl.textContent = totalSubtasks;
  avgSubtasksEl.textContent = avgSubtasks;
  memoryCountEl.textContent = totalTasks + totalSubtasks;
}

// Función para mostrar/ocultar estado vacío
function updateEmptyState() {
  if (tasks.length === 0) {
    emptyState.classList.remove('hidden');
    tasksContainer.innerHTML = '';
    tasksContainer.appendChild(emptyState);
  } else {
    emptyState.classList.add('hidden');
  }
}

// Función para renderizar tareas
function renderTasks(filteredTasks = null) {
  tasksContainer.innerHTML = '';
  const tasksToShow = filteredTasks || tasks;

  if (tasksToShow.length === 0) {
    updateEmptyState();
    updateStats();
    return;
  }

  tasksToShow.forEach((task, index) => {
    const taskEl = document.createElement('div');
    taskEl.className = 'task-item';
    taskEl.dataset.index = index;

    // Header de la tarea
    const headerEl = document.createElement('div');
    headerEl.className = 'task-header';

    const titleContainer = document.createElement('div');
    titleContainer.style.flex = '1';

    const titleEl = document.createElement('div');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;

    const subtaskCountEl = document.createElement('span');
    subtaskCountEl.className = 'subtask-count';
    subtaskCountEl.textContent = `${task.subtasks.length} subtarea(s)`;

    titleContainer.appendChild(titleEl);
    titleContainer.appendChild(subtaskCountEl);

    // Acciones de la tarea
    const actionsEl = document.createElement('div');
    actionsEl.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-sm btn-success';
    editBtn.innerHTML = '<i class="fas fa-edit"></i>';
    editBtn.title = 'Editar tarea';
    editBtn.onclick = (e) => {
      e.stopPropagation();
      openEditModal(index, 'task');
    };

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-sm btn-danger';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.title = 'Eliminar tarea';
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      deleteTask(index);
    };

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn btn-sm btn-outline toggle-btn';
    toggleBtn.innerHTML = '<i class="fas fa-chevron-down"></i>';
    toggleBtn.onclick = (e) => {
      e.stopPropagation();
      toggleSubtasks(index);
    };

    actionsEl.appendChild(editBtn);
    actionsEl.appendChild(deleteBtn);
    actionsEl.appendChild(toggleBtn);

    headerEl.appendChild(titleContainer);
    headerEl.appendChild(actionsEl);

    // Subtareas
    const subtasksEl = document.createElement('div');
    subtasksEl.className = 'subtasks';
    subtasksEl.id = `subtasks-${index}`;

    task.subtasks.forEach((subtask, subIndex) => {
      const subtaskEl = document.createElement('div');
      subtaskEl.className = 'subtask-item';

      const subtaskTitle = document.createElement('div');
      subtaskTitle.className = 'subtask-title';
      subtaskTitle.textContent = subtask.title;

      const subtaskActions = document.createElement('div');
      subtaskActions.className = 'subtask-actions';

      const editSubBtn = document.createElement('button');
      editSubBtn.className = 'btn btn-icon btn-sm btn-success';
      editSubBtn.innerHTML = '<i class="fas fa-edit"></i>';
      editSubBtn.title = 'Editar subtarea';
      editSubBtn.onclick = (e) => {
        e.stopPropagation();
        openEditModal(index, 'subtask', subIndex);
      };

      const deleteSubBtn = document.createElement('button');
      deleteSubBtn.className = 'btn btn-icon btn-sm btn-danger';
      deleteSubBtn.innerHTML = '<i class="fas fa-trash"></i>';
      deleteSubBtn.title = 'Eliminar subtarea';
      deleteSubBtn.onclick = (e) => {
        e.stopPropagation();
        deleteSubtask(index, subIndex);
      };

      const moveUpBtn = document.createElement('button');
      moveUpBtn.className = 'btn btn-icon btn-sm btn-outline';
      moveUpBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
      moveUpBtn.title = 'Mover arriba';
      moveUpBtn.onclick = (e) => {
        e.stopPropagation();
        moveSubtask(index, subIndex, -1);
      };

      const moveDownBtn = document.createElement('button');
      moveDownBtn.className = 'btn btn-icon btn-sm btn-outline';
      moveDownBtn.innerHTML = '<i class="fas fa-arrow-down"></i>';
      moveDownBtn.title = 'Mover abajo';
      moveDownBtn.onclick = (e) => {
        e.stopPropagation();
        moveSubtask(index, subIndex, 1);
      };

      subtaskActions.appendChild(editSubBtn);
      subtaskActions.appendChild(deleteSubBtn);
      subtaskActions.appendChild(moveUpBtn);
      subtaskActions.appendChild(moveDownBtn);

      subtaskEl.appendChild(subtaskTitle);
      subtaskEl.appendChild(subtaskActions);
      subtasksEl.appendChild(subtaskEl);
    });

    // Botón para añadir subtarea
    const addSubtaskBtn = document.createElement('button');
    addSubtaskBtn.className = 'btn btn-sm btn-primary';
    addSubtaskBtn.innerHTML = '<i class="fas fa-plus"></i> Añadir Subtarea';
    addSubtaskBtn.onclick = (e) => {
      e.stopPropagation();
      openSubtaskModal(index);
    };

    taskEl.appendChild(headerEl);
    taskEl.appendChild(subtasksEl);
    taskEl.appendChild(addSubtaskBtn);
    tasksContainer.appendChild(taskEl);
  });

  updateStats();
  updateEmptyState();
}

// Funciones para subtareas
function openSubtaskModal(taskIndex) {
  currentTaskIndex = taskIndex;
  subtaskInput.value = '';
  subtaskModal.style.display = 'flex';
  subtaskInput.focus();
}

function closeSubtaskModal() {
  subtaskModal.style.display = 'none';
  currentTaskIndex = null;
}

function addSubtask() {
  const title = subtaskInput.value.trim();
  if (title === '') {
    alert('El título de la subtarea no puede estar vacío.');
    return;
  }

  if (currentTaskIndex !== null) {
    tasks[currentTaskIndex].subtasks.push({ title });
    renderTasks();
    closeSubtaskModal();
  }
}

function deleteSubtask(taskIndex, subtaskIndex) {
  if (confirm('¿Estás seguro de que quieres eliminar esta subtarea?')) {
    tasks[taskIndex].subtasks.splice(subtaskIndex, 1);
    renderTasks();
  }
}

function moveSubtask(taskIndex, subtaskIndex, direction) {
  const subtasks = tasks[taskIndex].subtasks;
  const newIndex = subtaskIndex + direction;

  if (newIndex >= 0 && newIndex < subtasks.length) {
    [subtasks[subtaskIndex], subtasks[newIndex]] = [subtasks[newIndex], subtasks[subtaskIndex]];
    renderTasks();
  }
}

// Funciones para editar
function openEditModal(index, type, subIndex = null) {
  currentEditIndex = index;
  currentEditType = type;
  
  if (type === 'task') {
    editInput.value = tasks[index].title;
    editModal.querySelector('h2').innerHTML = '<i class="fas fa-edit"></i> Editar Tarea Principal';
  } else if (type === 'subtask') {
    editInput.value = tasks[index].subtasks[subIndex].title;
    currentEditIndex = { taskIndex: index, subIndex: subIndex };
    editModal.querySelector('h2').innerHTML = '<i class="fas fa-edit"></i> Editar Subtarea';
  }
  
  editModal.style.display = 'flex';
  editInput.focus();
}

function closeEditModal() {
  editModal.style.display = 'none';
  currentEditIndex = null;
  currentEditType = null;
}

function saveEdit() {
  const newTitle = editInput.value.trim();
  if (newTitle === '') {
    alert('El título no puede estar vacío.');
    return;
  }

  if (currentEditType === 'task') {
    tasks[currentEditIndex].title = newTitle;
  } else if (currentEditType === 'subtask') {
    tasks[currentEditIndex.taskIndex].subtasks[currentEditIndex.subIndex].title = newTitle;
  }

  renderTasks();
  closeEditModal();
}

// Funciones para tareas
function deleteTask(taskIndex) {
  if (confirm('¿Estás seguro de que quieres eliminar esta tarea y todas sus subtareas?')) {
    tasks.splice(taskIndex, 1);
    renderTasks();
  }
}

function toggleSubtasks(taskIndex) {
  const subtasksEl = document.getElementById(`subtasks-${taskIndex}`);
  const toggleBtn = subtasksEl.parentElement.querySelector('.toggle-btn i');
  
  if (subtasksEl.classList.contains('expanded')) {
    subtasksEl.classList.remove('expanded');
    toggleBtn.className = 'fas fa-chevron-down';
  } else {
    subtasksEl.classList.add('expanded');
    toggleBtn.className = 'fas fa-chevron-up';
  }
}

function collapseAllSubtasks() {
  document.querySelectorAll('.subtasks').forEach(el => {
    el.classList.remove('expanded');
    const toggleBtn = el.parentElement.querySelector('.toggle-btn i');
    if (toggleBtn) {
      toggleBtn.className = 'fas fa-chevron-down';
    }
  });
}

function expandAllSubtasks() {
  document.querySelectorAll('.subtasks').forEach(el => {
    el.classList.add('expanded');
    const toggleBtn = el.parentElement.querySelector('.toggle-btn i');
    if (toggleBtn) {
      toggleBtn.className = 'fas fa-chevron-up';
    }
  });
}

// Validar entrada de tarea principal
function validateTaskInput() {
  const title = taskInput.value.trim();
  if (title === '') {
    alert('El título de la tarea no puede estar vacío.');
    return null;
  }
  return title;
}

// Event Listeners para tareas principales
addStartBtn.addEventListener('click', () => {
  const title = validateTaskInput();
  if (title === null) return;
  tasks.unshift({ title, subtasks: [] });
  taskInput.value = '';
  renderTasks();
  taskInput.focus();
});

addEndBtn.addEventListener('click', () => {
  const title = validateTaskInput();
  if (title === null) return;
  tasks.push({ title, subtasks: [] });
  taskInput.value = '';
  renderTasks();
  taskInput.focus();
});

removeStartBtn.addEventListener('click', () => {
  if (tasks.length === 0) {
    alert('No hay tareas para eliminar.');
    return;
  }
  if (confirm('¿Eliminar la primera tarea?')) {
    tasks.shift();
    renderTasks();
  }
});

removeEndBtn.addEventListener('click', () => {
  if (tasks.length === 0) {
    alert('No hay tareas para eliminar.');
    return;
  }
  if (confirm('¿Eliminar la última tarea?')) {
    tasks.pop();
    renderTasks();
  }
});

// Búsqueda
searchBtn.addEventListener('click', () => {
  const query = searchInput.value.trim().toLowerCase();
  if (query === '') {
    renderTasks();
    return;
  }

  const filtered = tasks.filter(task =>
    task.title.toLowerCase().includes(query) ||
    task.subtasks.some(sub => sub.title.toLowerCase().includes(query))
  );
  
  if (filtered.length === 0) {
    tasksContainer.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-search"></i>
        <h3>No se encontraron resultados</h3>
        <p>No hay tareas que coincidan con "${query}"</p>
      </div>
    `;
  } else {
    renderTasks(filtered);
  }
});

// Limpiar búsqueda
clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  renderTasks();
  searchInput.focus();
});

// Botones de colapsar/expandir
collapseAllBtn.addEventListener('click', collapseAllSubtasks);
expandAllBtn.addEventListener('click', expandAllSubtasks);

// Event Listeners para modales
cancelSubtaskBtn.addEventListener('click', closeSubtaskModal);
saveSubtaskBtn.addEventListener('click', addSubtask);

cancelEditBtn.addEventListener('click', closeEditModal);
saveEditBtn.addEventListener('click', saveEdit);

// Cerrar modales al hacer clic fuera
window.addEventListener('click', (e) => {
  if (e.target === subtaskModal) closeSubtaskModal();
  if (e.target === editModal) closeEditModal();
});

// Permitir Enter para agregar tareas
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addEndBtn.click();
  }
});

// Permitir Enter en modales
subtaskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addSubtask();
  }
});

editInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    saveEdit();
  }
});

// Inicializar
renderTasks();
updateStats();

// Demo inicial (opcional - eliminar si no se desea)
setTimeout(() => {
  if (tasks.length === 0) {
    tasks = [
      {
        title: "Planificar proyecto final",
        subtasks: [
          { title: "Definir objetivos" },
          { title: "Crear cronograma" },
          { title: "Asignar recursos" }
        ]
      },
      {
        title: "Revisar documentación",
        subtasks: [
          { title: "Leer requerimientos" },
          { title: "Tomar notas importantes" }
        ]
      }
    ];
    renderTasks();
  }
}, 1000);