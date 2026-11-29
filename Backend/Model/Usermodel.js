
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({

    FullName: {
        type: String,
        required: true,
        trim: true
    },

    Email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    Password: {
        type: String,
        required: true
    },

    LessonProgress: [
        {
            lessonId: {
                type: String,
                required: true
            },

            completedParts: {
                type: [String],
                default: []
            },

            totalParts: {
                type: Number,
                default: 0,
                min: 0
            },

            isCompleted: {
                type: Boolean,
                default: false
            },

            examId: {
                type: String,
                default: null
            }
        }
    ],

    ExamProgress: [
        {
            examId: {
                type: String,
                required: true
            },

            score: {
                type: Number,
                required: true,
                default: 0,
                min: 0,
                max: 100
            },

            date: {
                type: Date,
                default: Date.now
            }
        }
    ],

    lastOnline: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

const UserModel = mongoose.model('User', UserSchema);

module.exports = UserModel;
