require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./routes/notificationRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.status(200).send('OK'));

app.use('/', routes);

const port = process.env.API_PORT || 3000;
if (require.main === module) {
  app.listen(port, () => console.log(`API running on port ${port}`));
}

module.exports = app;
