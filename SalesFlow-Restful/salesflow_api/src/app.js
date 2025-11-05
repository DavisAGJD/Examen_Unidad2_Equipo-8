const express = require('express');
const cors = require('cors');
require('dotenv').config();

const salesRoutes = require('./routes/sales.routes');

const app = express();

app.use(cors());
app.use(express.json()); 


app.use('/api', salesRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'SalesFlow API funcionando 🚀' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
