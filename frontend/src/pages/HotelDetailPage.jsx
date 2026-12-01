import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchHotelById,
  deleteHotel,
  clearSelectedHotel,
  clearDeleteSuccessMessage,
} from '../store/hotelSlice';
import { getImageUrl } from '../api/hotelApi';
import MapView from '../components/MapView';
import { ConfirmModal, SuccessPopup } from '../components/Modal';

function HotelDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    selectedHotel: hotel,
    detailLoading,
    deletingId,
    error,
    deleteSuccessMessage,
  } = useSelector((state) => state.hotels);

  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  const handleConfirmDelete = async () => {
    if (!hotel) return;
    const result = await dispatch(deleteHotel(hotel.id));
    if (deleteHotel.fulfilled.match(result)) {
      setConfirmOpen(false);
    }
  };

  const handleSuccessClose = () => {
    dispatch(clearDeleteSuccessMessage());
    navigate('/');
  };

  return (
    <>
      <Helmet>
        <title>{hotel ? `${hotel.title} | StayFinder` : 'Hotel Details | StayFinder'}</title>
        <meta
          name="description"
          content={hotel ? hotel.description.slice(0, 155) : 'View hotel details and map location.'}
        />
      </Helmet>

      <div className="container detail-container">
        <div className="back-row">
          <Link to="/" className="btn-link">
            &larr; Back to Hotels
          </Link>
        </div>

        {detailLoading ? (
          <div className="state-box">Loading hotel details...</div>
        ) : error && !hotel && !deleteSuccessMessage ? (
          <div className="state-box">
            <p className="field-error">{error}</p>
            <Link to="/" className="btn btn-primary">
              Go to Hotel List
            </Link>
          </div>
        ) : hotel ? (
          <>
            <article className="detail-card card-panel">
              <div className="detail-hero">
                <img
                  src={getImageUrl(hotel.image_path)}
                  alt={`${hotel.title} full view`}
                />
              </div>

              <div className="detail-content">
                <div className="detail-top">
                  <div>
                    <h2 className="detail-title">{hotel.title}</h2>
                    <p className="detail-coords">
                      Latitude: {Number(hotel.latitude).toFixed(6)} &middot; Longitude:{' '}
                      {Number(hotel.longitude).toFixed(6)}
                    </p>
                  </div>

                  <div className="detail-price-box">
                    <span className="price-amount">
                      &#8377;{Number(hotel.price).toLocaleString('en-IN')}
                    </span>
                    <span className="price-unit">per night</span>
                  </div>
                </div>

                <div className="detail-description">
                  <h3>About this property</h3>
                  <p>{hotel.description}</p>
                </div>

                <div className="detail-actions">
                  <Link to={`/hotels/edit/${hotel.id}`} className="btn btn-primary">
                    Edit Hotel
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => setConfirmOpen(true)}
                  >
                    Delete Hotel
                  </button>
                </div>
              </div>
            </article>

            <MapView
              latitude={hotel.latitude}
              longitude={hotel.longitude}
              hotelTitle={hotel.title}
            />
          </>
        ) : null}
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete Hotel"
        message={
          hotel
            ? `Are you sure you want to delete "${hotel.title}"? This action cannot be undone.`
            : ''
        }
        busy={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />

      <SuccessPopup
        open={Boolean(deleteSuccessMessage)}
        title="Hotel Deleted"
        message={deleteSuccessMessage}
        onClose={handleSuccessClose}
      />
    </>
  );
}

export default HotelDetailPage;
