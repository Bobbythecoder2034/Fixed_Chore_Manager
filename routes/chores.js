import express from 'express';
import Chore from '../models/Chore.js'
const router = express.Router();

// INDEX — list + basic search
router.get('/', async (req, res) => {

  const { search = '', room = '', priority = '' } = req.query;
  const q = {}
  if (search) {
    const re = new RegExp(search, 'i');
    // creates a reg expression object from the value of search and with 'i' make it case-insensitive
    // Example if search = 'jose' the regex would equal /jose/i
    q.$or = [
      //$or is a mongodb hn0obl kv that is used to match any of the conditions inside an array where each entry in the array is a condition to be matched
      {title:re,},
      {assignee:re,},
      {notes:re,},
    ]
  }
    if(room) q.room = room
    if(priority) q.priority = priority
    let total = await Chore.find({})
    let completed = await Chore.find({completed: true})
    let allDated = await Chore.find({deadline: { $ne: null }})
    let overdue = 0
    allDated.forEach(chore=>{
      console.log(chore.deadline + " < " + new Date())
      console.log(chore.deadline < new Date())
      if(chore.deadline < new Date()){
        
        overdue++
      }
    })
    total = total.length
    completed = completed.length

    const chores = await Chore.find(q).sort({createdAt: -1}).lean()
    
  res.render('chores/index', { chores, search, room, total, completed, overdue});
});

// NEW — show form
router.get('/new', (req, res) => {
  res.render('chores/new');
});

// FIXED****CREATE — handle form
router.post('/', async (req, res) => {
  try {
    console.log(req.body);
    let { title, room, priority, assignee, deadline, notes, completed } = req.body;

    // clean up a few fields
    if (completed === 'true') completed = true;
    if (completed === 'false') completed = false;
    if (!deadline) deadline = undefined;
    deadline = new Date(deadline).toISOString
    await Chore.create({
      title,
      room,
      priority,
      assignee,
      deadline,
      notes,
      completed,
    });

    res.redirect('/chores');
  } catch (err) {
    console.error('Error creating chore:', err);

    let errorMessage = 'Something went wrong creating the chore.';
    // MongoDB duplicate key error
    if (err.code === 11000 && err.keyPattern && err.keyPattern.title) {
      errorMessage = 'A chore with that title already exists. Please choose a different title.';
    }

    // re-render the form with the error and the previously entered data
    res.status(400).render('chores/new', {
      error: errorMessage,
      chore: req.body,
    });
  }
});

// SHOW
router.get('/:id', async (req, res) => { 
  const chore = await Chore.findById(req.params.id).lean()
  if(!chore) return res.status(404).send("Not Found")
    chore.createdAt = chore.createdAt || new Date()
  res.render('chores/show', { chore });
});

// EDIT — form
router.get('/:id/edit', async (req, res) => {
  const chore = await Chore.findById(req.params.id).lean()
  if(!chore) return res.status(404).send("Not Found")
  res.render('chores/edit', { chore:{...chore}, id:chore._id });
});

//FIXED*** UPDATE
router.put('/:id', async (req, res) => {
  try {
    console.log(req.body);
    let { title, room, priority, assignee, deadline, notes, completed } = req.body;

    if (completed === 'true') completed = true;
    if (completed === 'false') completed = false;
    if (!deadline) deadline = undefined;
    const chore = await Chore.findByIdAndUpdate(
      req.params.id,
      { title, room, priority, assignee, deadline, notes, completed },
      { new: true, runValidators: true }
    ).lean();

    if (!chore) return res.status(404).send('Not Found');

    res.redirect(`/chores/${chore._id}`);
  } catch (err) {
    console.error('Error updating chore:', err);

    let errorMessage = 'Something went wrong updating the chore.';
    if (err.code === 11000 && err.keyPattern && err.keyPattern.title) {
      errorMessage = 'A chore with that title already exists. Please choose a different title.';
    }

    const existing = await Chore.findById(req.params.id).lean();

    res.status(400).render('chores/edit', {
      error: errorMessage,
      chore: { ...existing, ...req.body },
      id: req.params.id,
    });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  await Chore.findByIdAndDelete(req.params.id)
  res.redirect('/chores');
});


export default router;
