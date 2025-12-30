import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    title: {
        type: String,
        required: [true, 'Please add a task title'],
        trim: true
    },
    description: {
        type: String,
        default: '',
        trim: true
    },
    column: {
        type: String,
        required: true,
        enum: ['backlog', 'todo', 'inprogress', 'review', 'done'],
        default: 'backlog'
    },
    order: {
        type: Number,
        default: 0
    }
},{
    timestamps: true
});

taskSchema.index({user: 1, column: 1}); //"Help MongoDB search faster by user and column together"

export default mongoose.model("Task", taskSchema);