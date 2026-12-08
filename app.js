var createError = require('http-errors');
var express = require('express');

// Allow the Angular frontend to communicate with the backend
var cors = require('cors');


// Handle user login sessions
var session = require('express-session');
var MongoStore = require('connect-mongo').MongoStore;

// Set up Passport authentication
var passport = require('./config/passport');

var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// Load environment variables from the .env file
require('dotenv').config();

// Connect the application to the MongoDB database
var connectDB = require('./config/db');
connectDB();


var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

// Load authentication routes
var authRouter = require('./routes/auth');

var app = express();

// Allow requests from the Angular frontend
app.use(cors({
    origin: 'http://localhost:4200',
    credentials: true
}));

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Store login sessions in MongoDB
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        collectionName: 'sessions'
    }),
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        secure: false,
        sameSite: 'lax'
    }
}));

// Enable Passport to manage user authentication
app.use(passport.initialize());
app.use(passport.session());

app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

// Handle login and registration requests
app.use('/auth', authRouter);

// Serve the Angular frontend
app.use(express.static(path.join(__dirname, 'frontend/dist/frontend/browser')));

app.get(['/login', '/register'], function(req, res) {
  res.sendFile(path.join(__dirname, 'frontend/dist/frontend/browser/index.html'));
});

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
