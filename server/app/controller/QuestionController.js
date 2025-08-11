const QuestionModel = require('../model/question');
const CategoryModel = require('../model/category');
const mongoose = require('mongoose')
const { questionValidation } = require('../helper/validation')


class QuestionController {

  async createQuestion(req, res) {
    console.log("Received categories from frontend:", req.body.categoryIds)

    try {
      const { question, categoryIds } = req.body;

      const { error } = questionValidation.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const newQuestion = await QuestionModel.create({
        question,
        categoryIds
      });

      res.status(201).json({
        message: 'Question created successfully',
        data: newQuestion
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create question' });
    }
  }

  async getAllQuestion(req, res) {
    try {
      const questions = await QuestionModel.aggregate([
        {
          $match: {}
        }
      ])
      return res.status(200).json({
        message: "questions fetched",
        data: questions
      })
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetched question' });
    }

  }

  //search by  question text  with answer and user 

  async searchAnsweredQuestionsByUser(req, res) {
    try {
      const userId = req.user._id; // from auth middleware
      const searchQuery = req.query.q || '';

      if (!searchQuery.trim()) {
        return res.status(400).json({ status: false, message: 'Search query is required' });
      }

      const result = await QuestionModel.aggregate([
        {
          $match: {
            question: { $regex: searchQuery, $options: 'i' }
          }
        },
        { $unwind: '$answers' },
        {
          $match: {
            'answers.userId': new mongoose.Types.ObjectId(userId)
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'answers.userId',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        {
          $project: {
            _id: 0,
            question: 1,
            answer: '$answers.answer',
            submittedAt: '$answers.submittedAt',
            timeZone: '$answers.timeZone',
            userName: '$user.userName'
          }
        },
        { $sort: { submittedAt: -1 } }
      ]);

      // Extract the username (first record’s userName, since all belong to same user)
      const userName = result.length > 0 ? result[0].userName : null;

      // Remove userName from each object in data
      const cleanedData = result.map(({ userName, ...rest }) => rest);

      res.status(200).json({
        status: true,
        userName,
        data: cleanedData
      });

    } catch (err) {
      console.error('Search Answer Error:', err);
      res.status(500).json({ status: false, message: 'Server error' });
    }
  }

  //search by question id 

  async getUserAnswerByQuestionId(req, res) {
    try {
      const userId = req.user._id; // from auth middleware
      const { questionId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(questionId)) {
        return res.status(400).json({ status: false, message: 'Invalid question ID' });
      }

      const result = await QuestionModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(questionId) } },
        { $unwind: '$answers' },
        { $match: { 'answers.userId': new mongoose.Types.ObjectId(userId) } },
        {
          $project: {
            _id: 0,
            question: 1,
            answer: '$answers.answer',
            submittedAt: '$answers.submittedAt',
            timeZone: '$answers.timeZone'
          }
        }
      ]);

      if (result.length === 0) {
        return res.status(404).json({ status: false, message: 'No answer found for this question by the user' });
      }

      res.status(200).json({ status: true, data: result });

    } catch (err) {
      console.error('getUserAnswerByQuestionId error:', err);
      res.status(500).json({ status: false, message: 'Server error' });
    }
  }

  //list all qusetion by category
  async listQuestionsByCategory(req, res) {
    try {
      const result = await QuestionModel.aggregate([
        {
          $lookup: {
            from: "categories",
            localField: "categoryIds",
            foreignField: "_id",
            as: "categoryDetails"
          }
        },
        {
          $unwind: {
            path: "$categoryDetails",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $group: {
            _id: "$categoryDetails.categoryName",
            questions: { $push: "$question" }
          }
        },
        {
          $project: {
            _id: 0,
            category: { $ifNull: ["$_id", "Uncategorized"] },
            questions: 1
          }
        },
        { $sort: { category: 1 } }
      ]);

     
      const reordered = result.map(item => ({
        category: item.category,
        questions: item.questions
      }));

      res.json({ status: true, data: reordered });

    } catch (err) {
      console.error("Error fetching questions by category:", err);
      res.status(500).json({ status: false, message: "Server error" });
    }
  }
// question count with category name
  async categoryWithQuestionCount(req, res) {
    try {
      const result = await QuestionModel.aggregate([
        { $unwind: "$categoryIds" }, // Break out each categoryId
        {
          $lookup: {
            from: "categories",
            localField: "categoryIds",
            foreignField: "_id",
            as: "categoryDetails"
          }
        },
        { $unwind: "$categoryDetails" },
        {
          $group: {
            _id: "$categoryDetails.categoryName",
            totalQuestions: { $sum: 1 }
          }
        },
        {
          $project: {
            _id: 0,
            category: "$_id",
            totalQuestions: 1
          }
        },
        { $sort: { category: 1 } }
      ]);

      res.json({ status: true, data: result });

    } catch (error) {
      console.error("Error fetching questions count by category:", err);
      res.status(500).json({ status: false, message: "Server error" });
    }
  }




}

module.exports = new QuestionController