import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchHotels,
  deleteHotel,
  setFilters,
  resetFilters,
  clearDeleteSuccessMessage,
} from '../store/hotelSlice';
import FilterSidebar from '../components/FilterSidebar';
import HotelCard from '../components/HotelCard';
import Pagination from '../components/Pagination';
import { ConfirmModal, SuccessPopup } from '../components/Modal';

function HotelListPage() {
  const dispatch = useDispatch();
  const {
    items,
    pagination,
    filters,
    loading,
    deletingId,
    error,
    deleteSuccessMessage,
  } = useSelector((state) => state.hotels);

  const [hotelToDelete, setHotelToDelete] = useState(null);

  useEffect(() => {
    const offset = (filters.page - 1) * filters.limit;
    dispatch(
      fetchHotels({
        title: filters.title,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        limit: filters.limit,
        offset,
      })
    );
  }, [dispatch, filters.title, filters.minPrice, filters.maxPrice, filters.page, filters.limit]);

  const handleApplyFilters = ({ title, minPrice, maxPrice }) => {
    dispatch(setFilters({ title, minPrice, maxPrice, page: 1 }));
  };

  const handleResetFilters = () => {
    dispatch(resetFilters());
  };

  const handlePageChange = (newPage) => {
    dispatch(setFilters({ page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    if (!hotelToDelete) return;
    const targetId = hotelToDelete.id;
    const result = await dispatch(deleteHotel(targetId));

    if (deleteHotel.fulfilled.match(result)) {
      setHotelToDelete(null);
      const nextPage = items.length === 1 && filters.page > 1 ? filters.page - 1 : filters.page;
      if (nextPage !== filters.page) {
        dispatch(setFilters({ page: nextPage }));
      } else {
        const offset = (nextPage - 1) * filters.limit;
        dispatch(
          fetchHotels({
            title: filters.title,
            minPrice: filters.minPrice,
            maxPrice: filters.maxPrice,
            limit: filters.limit,
            offset,
          })
        );
      }
    }
  };

  const seoTitle = filters.title
    ? `Hotels matching "${filters.title}" | StayFinder`
    : 'Browse Hotels | StayFinder';

  return (
    <>
      <Helmet>
        <title>{seoTitle}</title>
        <meta
          name="description"
          content="Browse hotels, filter by title and price range, view interactive map locations, and manage hotel listings."
        />
      </Helmet>

      <div className="container page-layout">
        <FilterSidebar
          filters={filters}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        />

        <main className="list-main">
          <div className="list-toolbar">
            <p className="result-count">
              <strong>{pagination.total}</strong>{' '}
              {pagination.total === 1 ? 'Hotel' : 'Hotels'} found
            </p>

            <div className="toolbar-right">
              <label htmlFor="per-page-select" className="per-page-label">
                Show:
              </label>
              <select
                id="per-page-select"
                className="form-control compact-select"
                value={filters.limit}
                onChange={(e) =>
                  dispatch(setFilters({ limit: Number(e.target.value), page: 1 }))
                }
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={15}>15 per page</option>
              </select>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {loading ? (
            <div className="state-box">Loading hotels...</div>
          ) : items.length === 0 ? (
            <div className="state-box">
              <p>No hotels match your current search or price filter.</p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleResetFilters}
                >
                  Clear Filters
                </button>
                <Link to="/hotels/add" className="btn btn-primary">
                  + Add Hotel
                </Link>
              </div>
            </div>
          ) : (
            <div className="hotel-card-list">
              {items.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  onDeleteClick={setHotelToDelete}
                  isDeleting={deletingId === hotel.id}
                />
              ))}
            </div>
          )}

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </main>
      </div>

      <ConfirmModal
        open={Boolean(hotelToDelete)}
        title="Delete Hotel"
        message={
          hotelToDelete
            ? `Are you sure you want to delete "${hotelToDelete.title}"? This action cannot be undone.`
            : ''
        }
        busy={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setHotelToDelete(null)}
      />

      <SuccessPopup
        open={Boolean(deleteSuccessMessage)}
        title="Hotel Deleted"
        message={deleteSuccessMessage}
        onClose={() => dispatch(clearDeleteSuccessMessage())}
      />
    </>
  );
}

export default HotelListPage;
