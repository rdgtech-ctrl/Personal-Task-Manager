# Personal Task Manager

A full-stack personal task manager web application built with Node.js, Express, and vanilla JavaScript. Features a clean, modern interface with comprehensive task management capabilities.

## Features

### Frontend
- **Clean, Modern Interface**: Responsive design that works on mobile and desktop
- **Task Management**: Add, edit, delete, and toggle task completion
- **Smart Filtering**: View all tasks, active tasks, or completed tasks
- **Real-time Counter**: Shows remaining active tasks
- **Edit-in-Place**: Click to edit tasks with a modal interface
- **Bulk Operations**: Mark all tasks complete/incomplete, clear completed tasks
- **Toast Notifications**: User feedback for all actions
- **Loading States**: Visual feedback during API operations
- **Keyboard Shortcuts**: Enhanced productivity with keyboard navigation

### Backend
- **RESTful API**: Complete CRUD operations for tasks
- **In-Memory Storage**: Simple storage solution (no database required)
- **Input Validation**: Comprehensive validation on both frontend and backend
- **Error Handling**: Proper error responses and fallback mechanisms
- **CORS Enabled**: Cross-origin resource sharing support

### Technical Features
- **Offline Support**: Local storage backup when server is unavailable
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: ARIA labels, keyboard navigation, focus management
- **Modern CSS**: CSS Grid, Flexbox, custom properties, smooth animations
- **Progressive Enhancement**: Works without JavaScript for basic functionality

## Installation

1. **Clone or download the project files**
2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a specific task |
| DELETE | `/api/tasks/:id` | Delete a specific task |
| PUT | `/api/tasks/toggle-all` | Toggle all tasks completion status |
| DELETE | `/api/tasks/completed` | Clear all completed tasks |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Add new task (when input is focused) |
| `Ctrl/Cmd + Enter` | Save task edit (in edit modal) |
| `Escape` | Cancel current action or clear input |
| `Ctrl/Cmd + A` | Toggle all tasks completion |
| `Shift + Delete` | Clear all completed tasks |

## Project Structure

```
personal-task-manager/
├── public/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # CSS styles and responsive design
│   └── app.js              # Frontend JavaScript application
├── server.js               # Express server with API endpoints
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Usage

### Adding Tasks
1. Type your task in the input field at the top
2. Click "Add Task" or press Enter
3. Task appears in the list below

### Managing Tasks
- **Complete/Uncomplete**: Click the checkbox next to any task
- **Edit**: Click the edit button (✏️) to modify task text
- **Delete**: Click the delete button (🗑️) to remove a task

### Filtering Tasks
Use the filter buttons to view:
- **All Tasks**: Shows every task
- **Active**: Shows only incomplete tasks
- **Completed**: Shows only completed tasks

### Bulk Operations
- **Toggle All**: Click the ↕ button to mark all tasks as complete/incomplete
- **Clear Completed**: Click the 🗑 button to delete all completed tasks

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Local Storage

The application automatically saves your tasks to browser local storage as a backup. If the server is unavailable, you can continue working offline, and your changes will sync when the connection is restored.

## Development

### Adding New Features
1. **Backend**: Add new API endpoints in `server.js`
2. **Frontend**: Extend the `TaskManager` class in `app.js`
3. **Styling**: Add CSS in `styles.css` using the existing design system

### CSS Custom Properties
The application uses CSS custom properties for consistent theming:
- Colors: `--primary-color`, `--success-color`, `--danger-color`
- Spacing: `--spacing-1` through `--spacing-16`
- Typography: `--font-size-xs` through `--font-size-3xl`

### Error Handling
The application includes comprehensive error handling:
- Network failures fall back to local storage
- Invalid input is validated on both client and server
- User feedback through toast notifications
- Graceful degradation for offline use

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions, please check the browser console for error messages and ensure:
- Node.js is installed and running
- Port 3000 is available
- Browser supports modern JavaScript features
