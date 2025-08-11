

const QuestionModel = require('../model/question');
const { answerValidation } = require('../helper/validation');
const httpStatusCode = require('../helper/httpStatusCode')
const { ObjectId } = require('mongoose').Types;
const mongoose = require('mongoose');
class UserAndAnswerController {
  // creating answer


async createAnswer(req, res) {
  try {
    const userId = req.user._id; 
    const { questionId, answer, timeZone } = req.body;

    // Validate input (answer and timeZone)
    const { error } = answerValidation.validate({ answer, timeZone });
    if (error) {
      return res.status(400).json({ status: false, message: error.details[0].message });
    }

    // Check if question exists
    const question = await QuestionModel.findById(questionId);
    if (!question) {
      return res.status(404).json({ status: false, message: 'Question not found' });
    }

    // Prepare answer object
    const answerObj = {
      userId,
      answer,
      timeZone,
      submittedAt: new Date()
    };

    // Push answer to question
    await QuestionModel.updateOne(
      { _id: questionId },
      { $push: { answers: answerObj } }
    );

    return res.status(201).json({
      status: true,
      message: 'Answer submitted successfully'
    });

  } catch (err) {
    console.error('createAnswer error:', err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
}





}

module.exports = new UserAndAnswerController