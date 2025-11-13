import express from 'express';
import path from 'path';
import methodOverride from 'method-override';
import choresRouter from './routes/chores.js';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose'
import dotenv from 'dotenv'
dotenv.config()

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// EJS + static
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Body parsing + method override for PUT/DELETE from forms
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

//MongoDB Connection
const uri = process.env.MONGODB_URI || ""
mongoose.connect(uri).then(()=>{
  console.log("Mongodb Connected")
}).catch(err=>{
  console.error('Mongodb Connection Error:', err)
})


// Home
app.get('/', (req, res) => {
  res.redirect('/chores');
});

// Routes
app.use('/chores', choresRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`To-Do List running at http://localhost:${PORT}`);
});

