const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage for tasks
let tasks = [];
let nextId = 1;

// Helper function to find task by ID
const findTaskById = (id) => tasks.find(task => task.id === parseInt(id));

// API Routes

// GET /tasks - Get all tasks
app.get('/api/tasks', (req, res) => {
  try {
    res.json({
      success: true,
      data: tasks,
      count: tasks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks',
      error: error.message
    });
  }
});

// POST /tasks - Create a new task
app.post('/api/tasks', (req, res) => {
  try {
    const { text } = req.body;
    
    // Validation
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Task text is required and must be a non-empty string'
      });
    }

    if (text.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Task text must be less than 500 characters'
      });
    }

    const newTask = {
      id: nextId++,
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasks.push(newTask);

    res.status(201).json({
      success: true,
      data: newTask,
      message: 'Task created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create task',
      error: error.message
    });
  }
});

// PUT /tasks/:id - Update a task
app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed } = req.body;

    const task = findTaskById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Validation
    if (text !== undefined) {
      if (typeof text !== 'string' || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Task text must be a non-empty string'
        });
      }
      if (text.trim().length > 500) {
        return res.status(400).json({
          success: false,
          message: 'Task text must be less than 500 characters'
        });
      }
      task.text = text.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'Completed status must be a boolean'
        });
      }
      task.completed = completed;
    }

    task.updatedAt = new Date().toISOString();

    res.json({
      success: true,
      data: task,
      message: 'Task updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update task',
      error: error.message
    });
  }
});

// DELETE /tasks/:id - Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const taskIndex = tasks.findIndex(task => task.id === parseInt(id));

    if (taskIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const deletedTask = tasks.splice(taskIndex, 1)[0];

    res.json({
      success: true,
      data: deletedTask,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete task',
      error: error.message
    });
  }
});

// Bulk operations

// PUT /tasks/toggle-all - Toggle all tasks completion status
app.put('/api/tasks/toggle-all', (req, res) => {
  try {
    const { completed } = req.body;
    
    if (typeof completed !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Completed status must be a boolean'
      });
    }

    tasks.forEach(task => {
      task.completed = completed;
      task.updatedAt = new Date().toISOString();
    });

    res.json({
      success: true,
      data: tasks,
      message: `All tasks marked as ${completed ? 'completed' : 'incomplete'}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to toggle all tasks',
      error: error.message
    });
  }
});

// DELETE /tasks/completed - Clear all completed tasks
app.delete('/api/tasks/completed', (req, res) => {
  try {
    const completedTasks = tasks.filter(task => task.completed);
    tasks = tasks.filter(task => !task.completed);

    res.json({
      success: true,
      data: completedTasks,
      message: `${completedTasks.length} completed tasks cleared`,
      remainingCount: tasks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to clear completed tasks',
      error: error.message
    });
  }
});

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Task Manager server running on http://localhost:${PORT}`);
  console.log(`📝 API endpoints available at http://localhost:${PORT}/api/tasks`);
});
