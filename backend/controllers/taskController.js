import Task from "../models/Task.js";

export const getTasks = async (req, res) => {
    try{
        const tasks = await Task.find({ user: req.user._id }).sort({ order: 1, createdAt: -1 });
        res.json(tasks);
    }catch(error){
        res.status(500).json({ message: error.message });
    }
};

export const createTask = async (req, res) => {
    try{
        const {title, description, column} = req.body;
        if(!title){
            return res.status(400).json({ message: 'Please provide a task title' });
        }

        const task = await Task.create({
            user: req.user._id,
            title,
            description: description || '',
            column: column || 'backlog',
            order: 0
        });

        res.status(201).json(task);
    }catch(error){
        res.status(500).json({ message: error.message });
    }
};

export const updateTask = async (req, res) => {
    try{
        const task =await Task.findById(req.params.id);

        if(!task){
            return res.status(404).json({message: 'Task not found'});
        }

        if (task.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { title, description, column, order } = req.body;

        task.title = title || task.title;
        task.description = description !== undefined ? description : task.description;
        task.column = column || task.column;
        task.order = order !== undefined ? order : task.order;

        const updatedTask = await task.save();
        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export const moveTask = async (req, res) => {
    try{
        const task = await Task.findById(req.params.id);

        if(!task){
            return res.status(404).json({message: 'Task not found'});
        }

        if(task.user.toString()!==req.user._id.toString()){
            return res.status(401).json({message:'not authorized'});
        }

        const { column } = req.body;

        if(!column){
            return res.status(400).json({ message: 'Please provide a column' });
        }

        task.column = column;
        const updatedTask = await task.save();
        res.json(updatedTask);
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await task.deleteOne();
    res.json({ message: 'Task removed', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

