const Usermodel = require('../Model/Usermodel')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
require('dotenv').config()
const Secret = process.env.Secret

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
};

// SIGNUP
const Signup = async (req, res) => {
    try {
        const { FullName, Email, Password } = req.body;

        if (!FullName || !Email || !Password) {
            return res.status(400).json('Please fill all fields');
        }

        const normalizedEmail = Email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json('WrongEmail');
        }

        if (Password.length < 8) {
            return res.status(400).json('Password must be at least 8 characters');
        }

        const existingUser = await Usermodel.findOne({
            Email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(Password, 12);

        const newUser = new Usermodel({
            FullName: FullName.trim(),
            Email: normalizedEmail,
            Password: hashedPassword
        });

        await newUser.save();

        return res.status(201).json('User Saved');

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json('Email already exists');
        }

        console.error('Signup error:', error);
        return res.status(500).json('Server error');
    }
};

// LOGIN
const Login = async (req, res) => {
    try {
        const { Email, Password } = req.body;

        if (!Email || !Password) {
            return res.status(400).json('Please fill all fields');
        }

        const normalizedEmail = Email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json('WrongEmail');
        }

        const user = await Usermodel.findOne({
            Email: normalizedEmail
        });

        if (!user) {
            return res.status(400).json('User Doesnt Exist');
        }

        const correctPassword = await bcrypt.compare(
            Password,
            user.Password
        );

        if (!correctPassword) {
            return res.status(400).json('Password Incorrect');
        }

        if (!Secret) {
            console.error('JWT secret is missing');
            return res.status(500).json('Server configuration error');
        }

        const token = jwt.sign(
            { Name: user.FullName,id: user._id},
            Secret,
            { expiresIn: '1d' }
        );

        res.cookie('UserLoggedIn', true, {
            ...cookieOptions,
            maxAge: 24 * 60 * 60 * 1000
        });

        res.cookie('Token', token, {
            ...cookieOptions,
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.json(user.FullName);

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json('Server error');
    }
};


// LOGOUT
const logout = (req,res)=>{
    res.clearCookie('UserLoggedIn');
    res.clearCookie('Token');
    res.json('LoggedOut')
}

// CHECK AUTHENTICATION
const Auth = (req, res) => {
    try {
        const token = req.cookies?.Token;

        if (!token) {
            return res.status(401).json('Invalid Token');
        }

        if (!Secret) {
            return res.status(500).json('Server configuration error');
        }

        const decodedUser = jwt.verify(token, Secret);

        return res.json(decodedUser.Name);

    } catch (error) {
        return res.status(401).json('Invalid or expired token');
    }
};

const Lessonprogress = async (req, res) => {
    try {
        const  id  = req.user;                                          // set by middleware
        const { lessonId, completedParts, isCompleted , totalParts ,examId}=req.body
        const user = await Usermodel.findById(id);
        if (!user) {
            return res.status(404).json("User not found" );
        }
        const existingLesson = user.LessonProgress.find((lesson) => lesson.lessonId === lessonId);
        if (existingLesson) {
            existingLesson.completedParts = completedParts;
            existingLesson.isCompleted = isCompleted;
            existingLesson.totalParts = totalParts;
            existingLesson.examId = examId;
        } else {
            user.LessonProgress.push({
                lessonId,
                completedParts,
                isCompleted,
                totalParts,
                examId
            });
        }

        await user.save();
        return res.json({
            message: "Lesson progress saved successfully",
            lessonProgress: user.LessonProgress
        });

    } catch (error) {
        console.error(error);
        res.status(500).json("Server error");
    }
};

const Examprogress = async (req,res)=>{
    try {
        const id=req.user                                           // set by middleware
        const{examId , score}=req.body  
        const user = await Usermodel.findById(id)
        if(!user){
           return  res.status(404).json('Cant find user')
        }
        const Existingexam = user.ExamProgress.find((exam)=>exam.examId ==examId)
        if(Existingexam){
            Existingexam.score=score
            Existingexam.date = new Date();
        } else {
             user.ExamProgress.push({
                examId,
                score,
                date: new Date()
            });
        }

        await user.save()
        return res.json({
            message: "Exam progress saved successfully",
            ExamProgress: user.ExamProgress
        });
    } catch(error) {
        console.error(error);
        res.status(500).json("Server error");
    }   
}
const UserProfile = async (req,res)=>{
    const id = req.user
    try{
        const user = await Usermodel. findById(id)
         if (!user) {
            return res.status(404).json('User not found');
        }
        return res.json(user)
    } catch(err){
         res.status(500).json("Server error");
    }
    
}

///// Auth middleware:
const Authmiddleware =(req ,res , next)=>{
    const Token=req.cookies.Token
    if(Token){
        try{
        const decodeduser=jwt.verify( Token,Secret)
        req.user=decodeduser.id
        next()
        }
        catch (error){
            return res.status(403).json("Invalid or expired token")
        }
    } else {
       return  res.status(403).json("No token Provided")
    }
}

module.exports ={
    Signup,
    Login,
    logout,
    Auth,
    Lessonprogress,
    Examprogress,
    Authmiddleware,
    UserProfile
}