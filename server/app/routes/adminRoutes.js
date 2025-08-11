const express = require("express")
const AdminController = require("../controller/AdminController")
// const productImageUploads=require('../helper/productImageUpload')
const QuestionController = require('../controller/QuestionController')
const CategoryController = require('../controller/CategoryController')
const {AuthCheck}=require('../middleware/auth')
const router = express.Router()


// router.post("/register",UsersImageUploads.single('image'),AuthController.register)
router.get("/", AdminController.dashboard)

//question admin route
router.get('/question/list', AdminController.listQuestionPage)


router.get('/question/add', AdminController.addQuestionPage)

//create question
router.post('/question/create', QuestionController.createQuestion)

//get all questions
router.get('/questions', QuestionController.getAllQuestion)

//search question with answer and user

router.get('/questions/search-user-answers',AuthCheck, QuestionController.searchAnsweredQuestionsByUser);

router.get('/listQuestionByCat',QuestionController.listQuestionsByCategory)

router.get('/cat-question-count',QuestionController.categoryWithQuestionCount)
// router.get('/question/:id/edit')

// router.put('/question/update/:id')

// router.delete('/question/delete/:id')

//category admin route
router.get('/category/list', AdminController.listCategoryPage)

//display all category
router.get('/categories', CategoryController.getAllCategories)


//create category
router.post('/category/create', CategoryController.createCategory)

router.get('/category/add', AdminController.addCategoryPage)

router.get('/category/:id/edit', AdminController.editCategory)
//update category
router.put('/category/update/:id', CategoryController.updateCategory)
//delete category
router.delete('/category/delete/:id', CategoryController.deleteCategory)

//get all users with answera route

router.get('/user/list', AdminController.getUserWithAnswer)
 


module.exports = router