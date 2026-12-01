import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">StayFinder</div>
          <p className="footer-copy">
            &copy; {new Date().getFullYear()} StayFinder Hotel Directory.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Browse Hotels</Link></li>
            <li><Link to="/hotels/add">Add New Hotel</Link></li>
          </ul>
        </div>

        <div>
          <h4>Features</h4>
          <ul>
            <li>Search by Title</li>
            <li>Price Range Filter</li>
            <li>Map &amp; Geolocation</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
