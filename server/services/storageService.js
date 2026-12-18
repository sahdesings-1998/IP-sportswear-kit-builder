const cloudinary = require('cloudinary').v2;

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

async function storeUploadedFile(file, category) {
  if (isCloudinaryConfigured()) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: `ipsports-kit-builder/${category}`,
      resource_type: 'image'
    });
    return {
      storedUrl: result.secure_url,
      storageProvider: 'cloudinary',
      cloudinaryPublicId: result.public_id
    };
  }

  return {
    storedUrl: `/uploads/${file.filename}`,
    storageProvider: 'local',
    cloudinaryPublicId: ''
  };
}

module.exports = { storeUploadedFile, isCloudinaryConfigured };
