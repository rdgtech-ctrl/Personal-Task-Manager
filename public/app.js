// Task Manager Application
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.editingTaskId = null;
        this.apiBaseUrl = '/api/tasks';
        
        // DOM elements
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.taskList = document.getElementById('taskList');
        this.taskControls = document.getElementById('taskControls');
        this.taskCounter = document.getElementById('taskCounter');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.toggleAllBtn = document.getElementById('toggleAllBtn');
        this.clearCompletedBtn = document.getElementById('clearCompletedBtn');
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.emptyState = document.getElementById('emptyState');
        this.inputFeedback = document.getElementById('inputFeedback');
        this.toastContainer = document.getElementById('toastContainer');
        
        // Modal elements
        this.editModal = document.getElementById('editModal');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.closeModal = document.getElementById('closeModal');
        this.cancelEdit = document.getElementById('cancelEdit');
        this.saveEdit = document.getElementById('saveEdit');
        this.charCount = document.getElementById('charCount');
        
        this.init();
    }
    
    async init() {
        this.setupEventListeners();
        this.setupKeyboardShortcuts();
        await this.loadTasks();
        this.loadFromLocalStorage();
    }
    
    setupEventListeners() {
        // Task input and add button
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('input', () => this.validateInput());
        
        // Filter buttons
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Control buttons
        this.toggleAllBtn.addEventListener('click', () => this.toggleAllTasks());
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompletedTasks());
        
        // Modal events
        this.closeModal.addEventListener('click', () => this.closeEditModal());
        this.cancelEdit.addEventListener('click', () => this.closeEditModal());
        this.saveEdit.addEventListener('click', () => this.saveTaskEdit());
        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) this.closeEditModal();
        });
        
        // Edit input character count
        this.editTaskInput.addEventListener('input', () => {
            this.charCount.textContent = this.editTaskInput.value.length;
        });
        
        // Auto-save to localStorage on visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveToLocalStorage();
            }
        });
        
        // Save on page unload
        window.addEventListener('beforeunload', () => {
            this.saveToLocalStorage();
        });
    }
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Enter key in task input
            if (e.target === this.taskInput && e.key === 'Enter') {
                e.preventDefault();
                this.addTask();
            }
            
            // Enter key in edit modal
            if (e.target === this.editTaskInput && e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                this.saveTaskEdit();
            }
            
            // Escape key
            if (e.key === 'Escape') {
                if (this.editModal.style.display !== 'none') {
                    this.closeEditModal();
                } else if (this.taskInput === document.activeElement) {
                    this.taskInput.blur();
                    this.taskInput.value = '';
                    this.validateInput();
                }
            }
            
            // Ctrl/Cmd + A to toggle all tasks
            if ((e.ctrlKey || e.metaKey) && e.key === 'a' && e.target !== this.taskInput && e.target !== this.editTaskInput) {
                e.preventDefault();
                this.toggleAllTasks();
            }
            
            // Delete key to clear completed tasks
            if (e.key === 'Delete' && e.shiftKey && e.target !== this.taskInput && e.target !== this.editTaskInput) {
                e.preventDefault();
                this.clearCompletedTasks();
            }
        });
    }
    
    validateInput() {
        const value = this.taskInput.value.trim();
        const feedback = this.inputFeedback;
        
        feedback.className = 'input-feedback';
        
        if (value.length === 0) {
            feedback.textContent = '';
            this.addTaskBtn.disabled = false;
        } else if (value.length > 500) {
            feedback.textContent = 'Task text must be less than 500 characters';
            feedback.classList.add('error');
            this.addTaskBtn.disabled = true;
        } else {
            feedback.textContent = '';
            this.addTaskBtn.disabled = false;
        }
    }
    
    async loadTasks() {
        try {
            this.showLoading(true);
            const response = await fetch(this.apiBaseUrl);
            const result = await response.json();
            
            if (result.success) {
                this.tasks = result.data;
                this.renderTasks();
                this.updateUI();
            } else {
                this.showToast('Error loading tasks', result.message, 'error');
                // Fallback to localStorage
                this.loadFromLocalStorage();
            }
        } catch (error) {
            console.error('Failed to load tasks:', error);
            this.showToast('Connection Error', 'Failed to load tasks from server. Using local storage.', 'warning');
            this.loadFromLocalStorage();
        } finally {
            this.showLoading(false);
        }
    }
    
    async addTask() {
        const text = this.taskInput.value.trim();
        if (!text || text.length > 500) return;
        
        try {
            this.addTaskBtn.disabled = true;
            this.addTaskBtn.innerHTML = '<span class="spinner"></span>';
            
            const response = await fetch(this.apiBaseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text }),
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.tasks.push(result.data);
                this.taskInput.value = '';
                this.validateInput();
                this.renderTasks();
                this.updateUI();
                this.saveToLocalStorage();
                this.showToast('Success', 'Task added successfully', 'success');
            } else {
                this.showToast('Error', result.message, 'error');
            }
        } catch (error) {
            console.error('Failed to add task:', error);
            // Fallback: add to local storage
            const newTask = {
                id: Date.now(),
                text,
                completed: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.tasks.push(newTask);
            this.taskInput.value = '';
            this.validateInput();
            this.renderTasks();
            this.updateUI();
            this.saveToLocalStorage();
            this.showToast('Offline Mode', 'Task saved locally. Will sync when connection is restored.', 'warning');
        } finally {
            this.addTaskBtn.disabled = false;
            this.addTaskBtn.innerHTML = '<span class="btn-text">Add Task</span><span class="btn-icon">+</span>';
        }
    }
    
    async toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        const newCompleted = !task.completed;
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/${taskId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ completed: newCompleted }),
            });
            
            const result = await response.json();
            
            if (result.success) {
                task.completed = newCompleted;
                task.updatedAt = result.data.updatedAt;
                this.renderTasks();
                this.updateUI();
                this.saveToLocalStorage();
            } else {
                this.showToast('Error', result.message, 'error');
            }
        } catch (error) {
            console.error('Failed to toggle task:', error);
            // Fallback: update locally
            task.completed = newCompleted;
            task.updatedAt = new Date().toISOString();
            this.renderTasks();
            this.updateUI();
            this.saveToLocalStorage();
        }
    }
    
    async deleteTask(taskId) {
        if (!confirm('Are you sure you want to delete this task?')) return;
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/${taskId}`, {
                method: 'DELETE',
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.tasks = this.tasks.filter(t => t.id !== taskId);
                this.renderTasks();
                this.updateUI();
                this.saveToLocalStorage();
                this.showToast('Success', 'Task deleted successfully', 'success');
            } else {
                this.showToast('Error', result.message, 'error');
            }
        } catch (error) {
            console.error('Failed to delete task:', error);
            // Fallback: delete locally
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.renderTasks();
            this.updateUI();
            this.saveToLocalStorage();
            this.showToast('Offline Mode', 'Task deleted locally', 'warning');
        }
    }
    
    openEditModal(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        this.editingTaskId = taskId;
        this.editTaskInput.value = task.text;
        this.charCount.textContent = task.text.length;
        this.editModal.style.display = 'flex';
        
        // Focus and select text
        setTimeout(() => {
            this.editTaskInput.focus();
            this.editTaskInput.select();
        }, 100);
    }
    
    closeEditModal() {
        this.editModal.style.display = 'none';
        this.editingTaskId = null;
        this.editTaskInput.value = '';
        this.charCount.textContent = '0';
    }
    
    async saveTaskEdit() {
        if (!this.editingTaskId) return;
        
        const text = this.editTaskInput.value.trim();
        if (!text || text.length > 500) {
            this.showToast('Error', 'Task text is required and must be less than 500 characters', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/${this.editingTaskId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text }),
            });
            
            const result = await response.json();
            
            if (result.success) {
                const task = this.tasks.find(t => t.id === this.editingTaskId);
                if (task) {
                    task.text = result.data.text;
                    task.updatedAt = result.data.updatedAt;
                }
                this.closeEditModal();
                this.renderTasks();
                this.saveToLocalStorage();
                this.showToast('Success', 'Task updated successfully', 'success');
            } else {
                this.showToast('Error', result.message, 'error');
            }
        } catch (error) {
            console.error('Failed to update task:', error);
            // Fallback: update locally
            const task = this.tasks.find(t => t.id === this.editingTaskId);
            if (task) {
                task.text = text;
                task.updatedAt = new Date().toISOString();
            }
            this.closeEditModal();
            this.renderTasks();
            this.saveToLocalStorage();
            this.showToast('Offline Mode', 'Task updated locally', 'warning');
        }
    }
    
    async toggleAllTasks() {
        const allCompleted = this.tasks.every(task => task.completed);
        const newCompleted = !allCompleted;
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/toggle-all`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ completed: newCompleted }),
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.tasks = result.data;
                this.renderTasks();
                this.updateUI();
                this.saveToLocalStorage();
                this.showToast('Success', `All tasks marked as ${newCompleted ? 'completed' : 'incomplete'}`, 'success');
            } else {
                this.showToast('Error', result.message, 'error');
            }
        } catch (error) {
            console.error('Failed to toggle all tasks:', error);
            // Fallback: update locally
            this.tasks.forEach(task => {
                task.completed = newCompleted;
                task.updatedAt = new Date().toISOString();
            });
            this.renderTasks();
            this.updateUI();
            this.saveToLocalStorage();
        }
    }
    
    async clearCompletedTasks() {
        const completedTasks = this.tasks.filter(task => task.completed);
        if (completedTasks.length === 0) {
            this.showToast('Info', 'No completed tasks to clear', 'warning');
            return;
        }
        
        if (!confirm(`Are you sure you want to delete ${completedTasks.length} completed task(s)?`)) return;
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/completed`, {
                method: 'DELETE',
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.tasks = this.tasks.filter(task => !task.completed);
                this.renderTasks();
                this.updateUI();
                this.saveToLocalStorage();
                this.showToast('Success', result.message, 'success');
            } else {
                this.showToast('Error', result.message, 'error');
            }
        } catch (error) {
            console.error('Failed to clear completed tasks:', error);
            // Fallback: clear locally
            const clearedCount = completedTasks.length;
            this.tasks = this.tasks.filter(task => !task.completed);
            this.renderTasks();
            this.updateUI();
            this.saveToLocalStorage();
            this.showToast('Offline Mode', `${clearedCount} completed tasks cleared locally`, 'warning');
        }
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.renderTasks();
    }
    
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }
    
    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            this.taskList.style.display = 'none';
            this.emptyState.style.display = 'block';
            
            // Update empty state message based on filter
            const emptyStateTitle = this.emptyState.querySelector('h3');
            const emptyStateText = this.emptyState.querySelector('p');
            
            if (this.tasks.length === 0) {
                emptyStateTitle.textContent = 'No tasks yet';
                emptyStateText.textContent = 'Add your first task above to get started!';
            } else if (this.currentFilter === 'active') {
                emptyStateTitle.textContent = 'No active tasks';
                emptyStateText.textContent = 'All tasks are completed! 🎉';
            } else if (this.currentFilter === 'completed') {
                emptyStateTitle.textContent = 'No completed tasks';
                emptyStateText.textContent = 'Complete some tasks to see them here.';
            }
        } else {
            this.taskList.style.display = 'flex';
            this.emptyState.style.display = 'none';
            
            this.taskList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
            
            // Add event listeners to task elements
            this.taskList.querySelectorAll('.task-item').forEach(item => {
                const taskId = parseInt(item.dataset.taskId);
                
                // Checkbox toggle
                const checkbox = item.querySelector('.task-checkbox');
                checkbox.addEventListener('click', () => this.toggleTask(taskId));
                
                // Edit button
                const editBtn = item.querySelector('.task-action-btn.edit');
                editBtn.addEventListener('click', () => this.openEditModal(taskId));
                
                // Delete button
                const deleteBtn = item.querySelector('.task-action-btn.delete');
                deleteBtn.addEventListener('click', () => this.deleteTask(taskId));
            });
        }
    }
    
    createTaskHTML(task) {
        const createdDate = new Date(task.createdAt).toLocaleDateString();
        const createdTime = new Date(task.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" tabindex="0" role="checkbox" aria-checked="${task.completed}"></div>
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="task-date">
                            📅 ${createdDate} at ${createdTime}
                        </span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-action-btn edit" title="Edit task">
                        ✏️
                    </button>
                    <button class="task-action-btn delete" title="Delete task">
                        🗑️
                    </button>
                </div>
            </li>
        `;
    }
    
    updateUI() {
        const activeTasks = this.tasks.filter(task => !task.completed);
        const completedTasks = this.tasks.filter(task => task.completed);
        
        // Update task counter
        const activeCount = activeTasks.length;
        this.taskCounter.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;
        
        // Show/hide controls
        this.taskControls.style.display = this.tasks.length > 0 ? 'flex' : 'none';
        
        // Update toggle all button state
        const allCompleted = this.tasks.length > 0 && activeTasks.length === 0;
        this.toggleAllBtn.title = allCompleted ? 'Mark all as incomplete' : 'Mark all as complete';
        
        // Update clear completed button state
        this.clearCompletedBtn.disabled = completedTasks.length === 0;
        this.clearCompletedBtn.style.opacity = completedTasks.length === 0 ? '0.5' : '1';
    }
    
    showLoading(show) {
        this.loadingIndicator.style.display = show ? 'flex' : 'none';
        this.emptyState.style.display = show ? 'none' : (this.tasks.length === 0 ? 'block' : 'none');
        this.taskList.style.display = show ? 'none' : (this.getFilteredTasks().length > 0 ? 'flex' : 'none');
    }
    
    showToast(title, message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || icons.info}</div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">&times;</button>
        `;
        
        // Add close functionality
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            toast.remove();
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 5000);
        
        this.toastContainer.appendChild(toast);
    }
    
    saveToLocalStorage() {
        try {
            localStorage.setItem('taskManagerData', JSON.stringify({
                tasks: this.tasks,
                currentFilter: this.currentFilter,
                lastSaved: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
        }
    }
    
    loadFromLocalStorage() {
        try {
            const data = localStorage.getItem('taskManagerData');
            if (data) {
                const parsed = JSON.parse(data);
                if (parsed.tasks && Array.isArray(parsed.tasks)) {
                    // Only load from localStorage if we don't have server data
                    if (this.tasks.length === 0) {
                        this.tasks = parsed.tasks;
                        this.renderTasks();
                        this.updateUI();
                    }
                    
                    if (parsed.currentFilter) {
                        this.setFilter(parsed.currentFilter);
                    }
                }
            }
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});
