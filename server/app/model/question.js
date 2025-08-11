
const mongoose = require('mongoose');


const AnswerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'

    },
    answer: {
        type: String,
        required: true
    },
  
    submittedAt: {
        type: Date,
        default: Date.now
    },
 
    timeZone: {
        type: String,
        required: true
    }
});

const QuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
 
    categoryIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'category',

    }],
    answers: [AnswerSchema], // Embedded answers
    createdAt: {
        type: Date,
        default: Date.now
    },
  
});

const QuestionModel = mongoose.model('question', QuestionSchema);

module.exports =  QuestionModel
   
   

