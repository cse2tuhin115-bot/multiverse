const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');

require('dotenv').config();

const app = express();

// Security middlewares
app.use(helmet());
app.use(mongoSanitize());
app.use(xss());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
app.use('/api', apiLimiter);

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const PORT = process.env.PORT;
mongoose.connect(process.env.ATLAS_URI);

const connection = mongoose.connection;
connection.once('open', () => {
    console.log('MongoDB database connection established successfully');
});
// Import routes
const userRoutes = require('./routes/userroute');
const postRoutes = require('./routes/postroute');
const commentRoutes = require('./routes/commentroute');
const storyRoutes = require('./routes/storyroute');
const messageRoutes = require('./routes/messageroute');
const notificationRoutes = require('./routes/notificationroute');

// Define your routes here
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/', (req, res) => {
    res.send('Multiverse Backend Running');
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});