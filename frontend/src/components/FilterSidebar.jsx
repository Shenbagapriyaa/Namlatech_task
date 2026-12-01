import { useState, useEffect } from 'react';

function FilterSidebar({ filters, onApply, onReset }) {
  const [title, setTitle] = useState(filters.title || '');
  const [minPrice, setMinPrice] = useState(filters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || '');
  const [rangeError, setRangeError] = useState('');

  useEffect(() => {
    setTitle(filters.title || '');
    setMinPrice(filters.minPrice || '');
    setMaxPrice(filters.maxPrice || '');
  }, [filters.title, filters.minPrice, filters.maxPrice]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
      setRangeError('Min price cannot be greater than max price.');
      return;
    }
    setRangeError('');
    onApply({ title, minPrice, maxPrice });
  };

  const handleClear = () => {
    setTitle('');
    setMinPrice('');
    setMaxPrice('');
    setRangeError('');
    onReset();
  };

  const applyPreset = (min, max) => {
    setMinPrice(min);
    setMaxPrice(max);
    setRangeError('');
    onApply({ title, minPrice: min, maxPrice: max });
  };

  return (
    <aside className="filter-sidebar">
      <form className="filter-card" onSubmit={handleSubmit}>
        <div className="filter-section">
          <h2 className="filter-heading">Search</h2>
          <input
            type="text"
            className="form-control"
            placeholder="Hotel title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Filter by hotel title"
          />
        </div>

        <div className="filter-section">
          <h2 className="filter-heading">Price Range (&#8377;)</h2>

          <div className="price-presets">
            <button
              type="button"
              className="preset-chip"
              onClick={() => applyPreset('', '3500')}
            >
              Under &#8377;3,500
            </button>
            <button
              type="button"
              className="preset-chip"
              onClick={() => applyPreset('3500', '6500')}
            >
              &#8377;3,500 - &#8377;6,500
            </button>
            <button
              type="button"
              className="preset-chip"
              onClick={() => applyPreset('6500', '')}
            >
              &#8377;6,500+
            </button>
          </div>

          <div className="price-inputs">
            <div className="price-field">
              <label htmlFor="minPrice">Min</label>
              <input
                id="minPrice"
                type="number"
                min="0"
                className="form-control"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className="price-field">
              <label htmlFor="maxPrice">Max</label>
              <input
                id="maxPrice"
                type="number"
                min="0"
                className="form-control"
                placeholder="20000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          {rangeError && <p className="field-error">{rangeError}</p>}
        </div>

        <div className="filter-actions">
          <button type="submit" className="btn btn-primary btn-block">
            Apply Filters
          </button>
          <button type="button" className="btn btn-light btn-block" onClick={handleClear}>
            Reset
          </button>
        </div>
      </form>
    </aside>
  );
}

export default FilterSidebar;
