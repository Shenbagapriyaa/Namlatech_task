import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HotelListPage from './pages/HotelListPage';
import HotelFormPage from './pages/HotelFormPage';
import HotelDetailPage from './pages/HotelDetailPage';

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <div className="app-content">
          <Routes>
            <Route path="/" element={<HotelListPage />} />
            <Route path="/hotels/add" element={<HotelFormPage mode="add" />} />
            <Route path="/hotels/edit/:id" element={<HotelFormPage mode="edit" />} />
            <Route path="/hotels/:id" element={<HotelDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
