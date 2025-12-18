const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// File paths
const MOVIES_FILE = './movies.json';
const BOOKINGS_FILE = './bookings.json';

// Ensure JSON files exist
if (!fs.existsSync(MOVIES_FILE)) fs.writeFileSync(MOVIES_FILE, '[]');
if (!fs.existsSync(BOOKINGS_FILE)) fs.writeFileSync(BOOKINGS_FILE, '[]');

// Multer setup for file uploads
const storage = multer.diskStorage({
    destination: './public/images',
    filename: (req, file, cb) => {
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Helper functions
const readData = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeData = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// Admin Auth Middleware
const authenticateAdmin = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (token === 'mysecrettoken') {
        next();
    } else {
        res.status(401).json({ message: 'Unauthorized' });
    }
};

// --- ROUTES ---

// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === 'yuvi') {
        return res.json({ token: 'mysecrettoken' });
    }
    res.status(401).json({ message: 'Invalid username or password' });
});

// Movie API Routes
app.get('/api/movies', (req, res) => res.json(readData(MOVIES_FILE)));
app.post('/api/movies', authenticateAdmin, upload.single('posterFile'), (req, res) => {
    const movies = readData(MOVIES_FILE);
    const newMovie = {
        id: Date.now().toString(),
        name: req.body.name,
        releaseDate: req.body.releaseDate,
        description: req.body.description,
        poster: `/images/${req.file.filename}`,
        trailerUrl: req.body.trailerUrl
    };
    movies.push(newMovie);
    writeData(MOVIES_FILE, movies);
    res.status(201).json(newMovie);
});
app.put('/api/movies/:id', authenticateAdmin, upload.single('posterFile'), (req, res) => {
    let movies = readData(MOVIES_FILE);
    const index = movies.findIndex(m => m.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Movie not found' });
    const updatedMovie = { ...movies[index], ...req.body };
    if (req.file) {
        updatedMovie.poster = `/images/${req.file.filename}`;
    }
    movies[index] = updatedMovie;
    writeData(MOVIES_FILE, movies);
    res.json(movies[index]);
});
app.delete('/api/movies/:id', authenticateAdmin, (req, res) => {
    let movies = readData(MOVIES_FILE);
    writeData(MOVIES_FILE, movies.filter(m => m.id !== req.params.id));
    res.status(204).send();
});

// Bookings API
app.get('/api/bookings', (req, res) => {
    const { movie, showtime } = req.query;
    const bookings = readData(BOOKINGS_FILE);
    const filteredBookings = bookings.filter(b => b.movie === movie && b.showtime === showtime);
    const bookedSeats = filteredBookings.flatMap(b => b.seats);
    res.json(bookedSeats);
});
app.post('/api/bookings', (req, res) => {
    const bookings = readData(BOOKINGS_FILE);
    bookings.push({ id: Date.now().toString(), ...req.body });
    writeData(BOOKINGS_FILE, bookings);
    res.status(201).json({ message: 'Booking successful' });
});

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'miksaa47@gmail.com', // Your email
        pass: 'zevl ylvv sdca ddqh'    // Your password (or App Password)
    }
});


// Email Ticket API
app.post('/send-ticket', async (req, res) => {
    const { movie, showtime, theater, seats, total, email, qrImage } = req.body;
    const htmlContent = `<h2>Your E-Ticket</h2><p><strong>Movie:</strong> ${movie}</p><p><strong>Showtime:</strong> ${showtime}</p><p><strong>Seats:</strong> ${seats}</p><p><strong>Total:</strong> ₹${total}</p><img src="${qrImage}" />`;
    try {
        await transporter.sendMail({ from: 'miksaa47@gmail.com', to: email, subject: 'Your Star Cineplex Ticket', html: htmlContent });
        res.json({ message: 'Ticket sent!' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to send ticket.' });
    }
});


// Contact API
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;
  console.log('New Contact Message:', { name, email, message });
  const mailOptions = {
      from: 'Star Cineplex Contact Form <miksaa47@gmail.com>',
      to: 'miksaa47@gmail.com',
      subject: `New Contact Message from ${name}`,
      html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong></p><p>${message}</p>`
  };
  try {
      await transporter.sendMail(mailOptions);
      res.json({ message: 'Message received successfully!' });
  } catch (error) {
      console.error('Error sending contact form email:', error);
      res.status(500).json({ message: 'Failed to send message.' });
  }
});

// Email Ticket API
app.post('/send-ticket', async (req, res) => {
    const { movie, showtime, theater, seats, total, email, qrImage } = req.body;
    const htmlContent = `<h2>Your E-Ticket</h2><p><strong>Movie:</strong> ${movie}</p><p><strong>Showtime:</strong> ${showtime}</p><p><strong>Seats:</strong> ${seats}</p><p><strong>Total:</strong> ₹${total}</p><img src="${qrImage}" />`;
    try {
        await transporter.sendMail({ from: 'miksaa47@gmail.com', to: email, subject: 'Your Star Cineplex Ticket', html: htmlContent });
        res.json({ message: 'Ticket sent!' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to send ticket.' });
    }
});

app.listen(PORT, () => console.log(`🍿 Server running at http://localhost:${PORT}`));