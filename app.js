const express = require('express');
const cors = require('cors');
require('dotenv').config();


/*********** Test database connection ************/
const { testDBConnection } = require('./src/config/dbconfig');

/*********** APIs models ************/
const { syncAdminModel } = require('./src/models/admin.model');
const { syncUserModel } = require('./src/models/user.model');
const { syncTaskModel } = require('./src/models/task.model')


/*********** express app ************/
const app = express();
app.use(express.json());


app.use(cors({
  origin: "http://localhost:3000", // frontend URL
  credentials: true
}));
/*********** Example endpoint ************/
app.get('/', (req, res) => {
  res.send('Hello, world!');
});



/*********** Auth routes ************/
app.use('/admin', require('./src/routes/admin.routes'));

app.use('/user', require('./src/routes/user.routes'));

app.use('/task', require('./src/routes/task.routes'))

/*********** Test database connection ************/
testDBConnection();

/*********** Sync models ************/
syncAdminModel();
syncUserModel();
syncTaskModel();


/*********** Start server ************/
const port = process.env.PORT || 5000
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
