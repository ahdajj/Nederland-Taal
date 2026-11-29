const express=require('express')
const route=express('Router')
const UserController = require('../Controller/UserController')


// Authentication
route.get('/me', UserController.Auth);
route.post('/Signup', UserController.Signup);
route.post('/Login', UserController.Login);
route.post('/Logout', UserController.logout);

// Protected user routes
route.get('/Profile', UserController.Authmiddleware,UserController.UserProfile);

// Protected progress routes
route.post('/Lessonprogress',UserController.Authmiddleware,UserController.Lessonprogress);
route.post('/ExamProgress',UserController.Authmiddleware,UserController.Examprogress
);

module.exports= route