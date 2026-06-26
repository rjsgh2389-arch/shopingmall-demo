require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const clientDistPath = path.join(__dirname, '../../client/dist');
const clientUrl = process.env.CLIENT_URL?.replace(/\/$/, '');

const corsOptions = clientUrl
  ? { origin: clientUrl, credentials: true }
  : undefined;

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', routes);

if (isProduction) {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }

    res.sendFile(path.join(clientDistPath, 'index.html'), (error) => {
      if (error) {
        next(error);
      }
    });
  });
}

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT} (${isProduction ? 'production' : 'development'})`);

      if (isProduction) {
        console.log(`Serving client from ${clientDistPath}`);
      }
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(
          `Port ${PORT} is already in use. Run stop-shopping-mall.bat or close the other server process.`,
        );
        process.exit(1);
      }

      throw error;
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
