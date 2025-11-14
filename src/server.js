const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookie = require('cookie-parser');
const mainRouter = require('./routes/main.routes');
const loger = require('./lib/winston');


const app = express();
app.use(cors());
app.use(cookie());
app.use(express.json());
app.use('/api', mainRouter);


const bootstrap = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        loger.info('DB connecting');
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => loger.info(`Server is running on http://127.0.0.1:${PORT}`));
    } catch (error) {
        loger.error(`DB failed: ${error.message}`);
    };
};

bootstrap();