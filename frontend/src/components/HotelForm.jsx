import { useState, useEffect } from 'react';
import { getImageUrl } from '../api/hotelApi';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function HotelForm({
  mode = 'add',
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = '',
}) {
  const isEdit = mode === 'edit';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [geoStatus, setGeoStatus] = useState('');

  useEffect(() => {
    if (isEdit && initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setLatitude(initialData.latitude !== undefined ? String(initialData.latitude) : '');
      setLongitude(initialData.longitude !== undefined ? String(initialData.longitude) : '');
      setPrice(initialData.price !== undefined ? String(initialData.price) : '');
      setPreviewUrl(initialData.image_path ? getImageUrl(initialData.image_path) : '');
      setImageFile(null);
    }
  }, [isEdit, initialData]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please choose a JPG, PNG, WEBP, or GIF image.',
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image must be smaller than 5 MB.',
      }));
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: '' }));
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }

    setGeoStatus('Detecting current coordinates...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setErrors((prev) => ({ ...prev, latitude: '', longitude: '' }));
        setGeoStatus('Coordinates filled from your current location.');
      },
      (err) => {
        setGeoStatus(err.message || 'Unable to retrieve your location.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const validate = () => {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Hotel title is required.';
    } else if (title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    } else if (title.trim().length > 150) {
      nextErrors.title = 'Title cannot exceed 150 characters.';
    }

    if (!description.trim()) {
      nextErrors.description = 'Description is required.';
    } else if (description.trim().length < 10) {
      nextErrors.description = 'Description should be at least 10 characters.';
    }

    const lat = Number(latitude);
    if (latitude.trim() === '' || Number.isNaN(lat) || lat < -90 || lat > 90) {
      nextErrors.latitude = 'Enter a valid latitude between -90 and 90.';
    }

    const lng = Number(longitude);
    if (longitude.trim() === '' || Number.isNaN(lng) || lng < -180 || lng > 180) {
      nextErrors.longitude = 'Enter a valid longitude between -180 and 180.';
    }

    const priceNum = Number(price);
    if (price.trim() === '' || Number.isNaN(priceNum) || priceNum <= 0) {
      nextErrors.price = 'Enter a valid price greater than 0.';
    }

    if (!isEdit && !imageFile) {
      nextErrors.image = 'Please upload a hotel image.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('latitude', latitude.trim());
    formData.append('longitude', longitude.trim());
    formData.append('price', price.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    onSubmit(formData);
  };

  return (
    <form className="hotel-form card-panel" onSubmit={handleSubmit} noValidate>
      <div className="form-header">
        <h2>{isEdit ? 'Edit Hotel Details' : 'Add a New Hotel'}</h2>
        <p className="muted-text">
          {isEdit
            ? 'Update hotel information or upload a new photo.'
            : 'Fill in the details below to publish a hotel listing.'}
        </p>
      </div>

      {serverError && <div className="alert alert-error">{serverError}</div>}

      <div className="form-group">
        <label htmlFor="hotel-image">
          Hotel Image {!isEdit && <span className="required">*</span>}
        </label>
        <div className="image-upload-box">
          <div className="image-preview">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={title ? `${title} preview` : 'Selected hotel preview'}
              />
            ) : (
              <div className="image-placeholder">No image selected</div>
            )}
          </div>
          <div className="image-upload-controls">
            <input
              id="hotel-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageChange}
            />
            <p className="field-hint">
              JPG, PNG, WEBP, or GIF up to 5 MB.
              {isEdit ? ' Leave empty to keep current image.' : ''}
            </p>
          </div>
        </div>
        {errors.image && <p className="field-error">{errors.image}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="hotel-title">
          Title <span className="required">*</span>
        </label>
        <input
          id="hotel-title"
          type="text"
          className={`form-control ${errors.title ? 'is-invalid' : ''}`}
          placeholder="e.g. Marina Bay Residency"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
          }}
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="hotel-description">
          Description <span className="required">*</span>
        </label>
        <textarea
          id="hotel-description"
          rows="4"
          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
          placeholder="Describe room amenities, surroundings, and highlights..."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
          }}
        />
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>

      <div className="form-row-header">
        <span>Location Coordinates</span>
        <button
          type="button"
          className="btn-link"
          onClick={handleUseMyLocation}
        >
          Use My Current Location
        </button>
      </div>
      {geoStatus && <p className="field-hint">{geoStatus}</p>}

      <div className="form-grid-2">
        <div className="form-group">
          <label htmlFor="hotel-latitude">
            Latitude <span className="required">*</span>
          </label>
          <input
            id="hotel-latitude"
            type="number"
            step="any"
            className={`form-control ${errors.latitude ? 'is-invalid' : ''}`}
            placeholder="e.g. 13.0500"
            value={latitude}
            onChange={(e) => {
              setLatitude(e.target.value);
              if (errors.latitude) setErrors((prev) => ({ ...prev, latitude: '' }));
            }}
          />
          {errors.latitude && <p className="field-error">{errors.latitude}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-longitude">
            Longitude <span className="required">*</span>
          </label>
          <input
            id="hotel-longitude"
            type="number"
            step="any"
            className={`form-control ${errors.longitude ? 'is-invalid' : ''}`}
            placeholder="e.g. 80.2824"
            value={longitude}
            onChange={(e) => {
              setLongitude(e.target.value);
              if (errors.longitude) setErrors((prev) => ({ ...prev, longitude: '' }));
            }}
          />
          {errors.longitude && <p className="field-error">{errors.longitude}</p>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="hotel-price">
          Price per Night (&#8377;) <span className="required">*</span>
        </label>
        <input
          id="hotel-price"
          type="number"
          step="0.01"
          min="1"
          className={`form-control ${errors.price ? 'is-invalid' : ''}`}
          placeholder="e.g. 4200"
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
            if (errors.price) setErrors((prev) => ({ ...prev, price: '' }));
          }}
        />
        {errors.price && <p className="field-error">{errors.price}</p>}
      </div>

      <div className="form-footer">
        <button type="button" className="btn btn-light" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : isEdit ? 'Update Hotel' : 'Create Hotel'}
        </button>
      </div>
    </form>
  );
}

export default HotelForm;
