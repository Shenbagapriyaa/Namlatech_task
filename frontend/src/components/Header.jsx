import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilters } from '../store/hotelSlice';

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const activeTitle = useSelector((state) => state.hotels.filters.title);
  const [searchInput, setSearchInput] = useState(activeTitle);

  useEffect(() => {
    setSearchInput(activeTitle);
  }, [activeTitle]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(setFilters({ title: searchInput, page: 1 }));
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  const getBreadcrumb = () => {
    if (location.pathname === '/hotels/add') return 'Add Hotel';
    if (location.pathname.startsWith('/hotels/edit/')) return 'Edit Hotel';
    if (location.pathname.startsWith('/hotels/')) return 'Hotel Details';
    return 'All Hotels';
  };

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">SF</span>
            <span className="brand-name">StayFinder</span>
          </Link>

          <form className="header-search" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="Search hotels by title..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search hotels by title"
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>

          <nav className="header-actions">
            <Link to="/hotels/add" className="btn btn-outline-primary">
              + Add Hotel
            </Link>
          </nav>
        </div>
      </div>

      <div className="sub-banner">
        <div className="container sub-banner-inner">
          <h1 className="sub-banner-title">Hotels</h1>
          <div className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>{getBreadcrumb()}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
