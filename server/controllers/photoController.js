const Photo = require('../models/Photo');

function normalizeEmotion(value) {
  if (!value) return '';
  const trimmed = value.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

async function getMyPhotos(req, res, next) {
  try {
    const { emotion } = req.query;
    const query = { userId: req.user.id };

    if (emotion) {
      query.emotion = normalizeEmotion(emotion);
    }

    const photos = await Photo.find(query).sort({ createdAt: -1 });
    return res.status(200).json(photos);
  } catch (error) {
    return next(error);
  }
}

async function createPhoto(req, res, next) {
  try {
    const rawEmotion = req.body.emotion;
    const caption = req.body.caption?.trim();

    let imageUrl = req.body.imageUrl?.trim();
    if (!imageUrl && req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    if (!imageUrl || !rawEmotion || !caption) {
      return res.status(400).json({
        message: 'imageUrl (or uploaded file), emotion, and caption are required.',
      });
    }

    const photo = await Photo.create({
      imageUrl,
      emotion: normalizeEmotion(rawEmotion),
      caption,
      userId: req.user.id,
    });

    return res.status(201).json(photo);
  } catch (error) {
    return next(error);
  }
}

async function deletePhoto(req, res, next) {
  try {
    const photo = await Photo.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({ message: 'Photo not found.' });
    }

    if (photo.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own photos.' });
    }

    await Photo.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'Photo deleted.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMyPhotos,
  createPhoto,
  deletePhoto,
};
