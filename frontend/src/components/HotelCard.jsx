import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '../api/hotelApi';

function truncateText(text, maxLength = 155) {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

function formatPrice(price) {
  return Number(price).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  });
}

function HotelCard({ hotel, onDeleteClick, isDeleting }) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/hotels/${hotel.id}`);
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    navigate(`/hotels/edit/${hotel.id}`);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDeleteClick(hotel);
  };

  return (
    <article
      className="hotel-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`View details for ${hotel.title}`}
    >
      <div className="hotel-card-media">
        <img
          src={getImageUrl(hotel.image_path)}
          alt={`${hotel.title} hotel view`}
          loading="lazy"
        />
      </div>

      <div className="hotel-card-body">
        <h3 className="hotel-card-title">{hotel.title}</h3>
        <div className="hotel-card-coords">
          Lat: {Number(hotel.latitude).toFixed(4)}, Lng: {Number(hotel.longitude).toFixed(4)}
        </div>
        <p className="hotel-card-desc">{truncateText(hotel.description)}</p>
      </div>

      <div className="hotel-card-aside">
        <div className="hotel-card-price">
          <span className="price-amount">&#8377;{formatPrice(hotel.price)}</span>
          <span className="price-unit">per night</span>
        </div>

        <div className="hotel-card-actions">
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/hotels/${hotel.id}`);
            }}
          >
            View Details
          </button>
          <div className="action-row">
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={handleEditClick}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger-outline"
              onClick={handleDeleteClick}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default HotelCard;
