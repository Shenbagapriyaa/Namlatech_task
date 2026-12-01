import { useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import {
  createHotel,
  updateHotel,
  fetchHotelById,
  clearSelectedHotel,
  clearFormError,
} from '../store/hotelSlice';
import HotelForm from '../components/HotelForm';

function HotelFormPage({ mode = 'add' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isEdit = mode === 'edit';

  const { selectedHotel, detailLoading, submitting, formError, error } = useSelector(
    (state) => state.hotels
  );

  useEffect(() => {
    dispatch(clearFormError());
    if (isEdit && id) {
      dispatch(fetchHotelById(id));
    }
    return () => {
      dispatch(clearSelectedHotel());
      dispatch(clearFormError());
    };
  }, [dispatch, isEdit, id]);

  const handleSubmit = async (formData) => {
    if (isEdit) {
      const result = await dispatch(updateHotel({ id, formData }));
      if (updateHotel.fulfilled.match(result)) {
        navigate(`/hotels/${id}`);
      }
    } else {
      const result = await dispatch(createHotel(formData));
      if (createHotel.fulfilled.match(result)) {
        navigate('/');
      }
    }
  };

  const pageTitle = isEdit
    ? `Edit ${selectedHotel?.title || 'Hotel'} | StayFinder`
    : 'Add New Hotel | StayFinder';

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta
          name="description"
          content={isEdit ? 'Update existing hotel listing details.' : 'Create a new hotel listing.'}
        />
      </Helmet>

      <div className="container narrow-container">
        <div className="back-row">
          <Link to={isEdit && id ? `/hotels/${id}` : '/'} className="btn-link">
            &larr; Back
          </Link>
        </div>

        {isEdit && detailLoading ? (
          <div className="state-box">Loading hotel details...</div>
        ) : isEdit && error && !selectedHotel ? (
          <div className="state-box">
            <p className="field-error">{error}</p>
            <Link to="/" className="btn btn-outline">
              Return to Hotel List
            </Link>
          </div>
        ) : (
          <HotelForm
            mode={mode}
            initialData={isEdit ? selectedHotel : null}
            onSubmit={handleSubmit}
            onCancel={() => navigate(isEdit && id ? `/hotels/${id}` : '/')}
            submitting={submitting}
            serverError={formError}
          />
        )}
      </div>
    </>
  );
}

export default HotelFormPage;
