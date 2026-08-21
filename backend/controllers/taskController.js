const Task = require('../models/Task');
const { uploadFile } = require('../config/cloudinary');
const { sendTaskCreatedEmail, sendTaskCompletedEmail } = require('../utils/emailService');
const { getWeatherByCity } = require('../utils/weatherService');

// @desc Get logged-in user tasks with filtering, search & pagination
// @route GET /api/tasks
// @access Private
const getTasks = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      search,
      startDate,
      endDate,
    } = req.query;

    // Filter tasks so users only access their own data
    const query = { user: req.user._id };

    if (status) query.status = status;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(endDate);
    }

    const numericPage = Number(page) || 1;
    const numericLimit = Number(limit) || 10;
    const skip = (numericPage - 1) * numericLimit;

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(numericLimit),
      Task.countDocuments(query),
    ]);

    // Attach weather info dynamically to each task if location exists
    const tasksWithWeather = await Promise.all(
      tasks.map(async (taskDoc) => {
        const task = taskDoc.toObject();
        if (task.location) {
          task.weather = await getWeatherByCity(task.location);
        } else {
          task.weather = null;
        }
        return task;
      })
    );

    res.json({
      data: tasksWithWeather,
      meta: {
        total,
        page: numericPage,
        lastPage: Math.ceil(total / numericLimit) || 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get single task by ID with weather details
// @route GET /api/tasks/:id
// @access Private
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const taskObj = task.toObject();
    if (taskObj.location) {
      taskObj.weather = await getWeatherByCity(taskObj.location);
    }

    res.json(taskObj);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Create a new task
// @route POST /api/tasks
// @access Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, location } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    let fileUrl = null;
    if (req.file) {
      fileUrl = await uploadFile(req.file);
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status: status || 'PENDING',
      priority: priority || 'MEDIUM',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      location,
      fileUrl,
    });

    const taskObj = task.toObject();
    if (taskObj.location) {
      taskObj.weather = await getWeatherByCity(taskObj.location);
    }

    // Trigger email notification
    sendTaskCreatedEmail(req.user.email, req.user.name, task);

    res.status(201).json(taskObj);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Update task
// @route PUT /api/tasks/:id
// @access Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const previousStatus = task.status;
    const { title, description, status, priority, dueDate, location } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
    if (location !== undefined) task.location = location;

    if (req.file) {
      task.fileUrl = await uploadFile(req.file);
    }

    const updatedTask = await task.save();
    const updatedTaskObj = updatedTask.toObject();

    if (updatedTaskObj.location) {
      updatedTaskObj.weather = await getWeatherByCity(updatedTaskObj.location);
    }

    // Trigger task completed notification if status changed to DONE
    if (previousStatus !== 'DONE' && updatedTask.status === 'DONE') {
      sendTaskCompletedEmail(req.user.email, req.user.name, updatedTask);
    }

    res.json(updatedTaskObj);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Delete task
// @route DELETE /api/tasks/:id
// @access Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task removed successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
