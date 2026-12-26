/**
 * upload.js — Multer file upload middleware
 *
 * Provides memory-storage multer middleware for Cloudinary & file handling.
 * Supports single file and batch multi-photo uploads (up to 30 photos at once).
 */
const multer = require('multer');
const { UPLOAD } = require('../utils/constants');
const { BadRequestError } = require('../utils/ApiError');

const storage = multer.memoryStorage();

const imageFilter = (req, file, cb) => {
  if (UPLOAD.ALLOWED_IMAGE_TYPES.includes(file.mimetype) || file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(
      new BadRequestError(
        `Invalid image type: ${file.mimetype}. Allowed: ${UPLOAD.ALLOWED_IMAGE_TYPES.join(', ')}`
      ),
      false
    );
  }
};

const documentFilter = (req, file, cb) => {
  if (
    UPLOAD.ALLOWED_DOCUMENT_TYPES.includes(file.mimetype) ||
    file.mimetype === 'application/pdf' ||
    file.originalname.toLowerCase().endsWith('.pdf')
  ) {
    cb(null, true);
  } else {
    cb(
      new BadRequestError(
        `Invalid document type: ${file.mimetype}. Allowed: ${UPLOAD.ALLOWED_DOCUMENT_TYPES.join(', ')}`
      ),
      false
    );
  }
};

const imageOrDocumentFilter = (req, file, cb) => {
  if (
    UPLOAD.ALLOWED_IMAGE_TYPES.includes(file.mimetype) ||
    UPLOAD.ALLOWED_DOCUMENT_TYPES.includes(file.mimetype) ||
    file.mimetype.startsWith('image/') ||
    file.mimetype === 'application/pdf'
  ) {
    cb(null, true);
  } else {
    cb(new BadRequestError(`Invalid file format: ${file.mimetype}`), false);
  }
};

const imageUpload = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: UPLOAD.MAX_IMAGE_SIZE,
    files: 30, // Allows up to 30 photos in a single click
  },
});

const documentUpload = multer({
  storage,
  fileFilter: documentFilter,
  limits: {
    fileSize: UPLOAD.MAX_DOCUMENT_SIZE,
    files: 10,
  },
});

const mixedUpload = multer({
  storage,
  fileFilter: imageOrDocumentFilter,
  limits: {
    fileSize: UPLOAD.MAX_DOCUMENT_SIZE,
    files: 30,
  },
});

module.exports = { imageUpload, documentUpload, mixedUpload };
