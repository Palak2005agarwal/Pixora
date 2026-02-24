const express = require('express');
const multer = require('multer');
const path = require('path');
const { getMyPhotos, createPhoto, deletePhoto } = require('../controllers/photoController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-').toLowerCase();
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const upload = multer({ storage });

router.get('/my', authMiddleware, getMyPhotos);
router.post('/', authMiddleware, upload.single('imageFile'), createPhoto);
router.delete('/:id', authMiddleware, deletePhoto);

module.exports = router;
