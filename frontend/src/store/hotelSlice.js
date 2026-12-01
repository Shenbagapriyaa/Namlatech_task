import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchHotelsApi,
  fetchHotelByIdApi,
  createHotelApi,
  updateHotelApi,
  deleteHotelApi,
} from '../api/hotelApi';

export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (queryParams, { rejectWithValue }) => {
    try {
      return await fetchHotelsApi(queryParams);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await fetchHotelByIdApi(id);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (formData, { rejectWithValue }) => {
    try {
      return await createHotelApi(formData);
    } catch (err) {
      return rejectWithValue({ message: err.message, errors: err.errors });
    }
  }
);

export const updateHotel = createAsyncThunk(
  'hotels/updateHotel',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      return await updateHotelApi(id, formData);
    } catch (err) {
      return rejectWithValue({ message: err.message, errors: err.errors });
    }
  }
);

export const deleteHotel = createAsyncThunk(
  'hotels/deleteHotel',
  async (id, { rejectWithValue }) => {
    try {
      return await deleteHotelApi(id, true);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  items: [],
  selectedHotel: null,
  pagination: {
    total: 0,
    limit: 5,
    offset: 0,
    totalPages: 1,
    currentPage: 1,
  },
  filters: {
    title: '',
    minPrice: '',
    maxPrice: '',
    page: 1,
    limit: 5,
  },
  loading: false,
  detailLoading: false,
  submitting: false,
  deletingId: null,
  error: null,
  formError: null,
  deleteSuccessMessage: '',
};

const hotelSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    setFilters(state, action) {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },
    resetFilters(state) {
      state.filters = {
        title: '',
        minPrice: '',
        maxPrice: '',
        page: 1,
        limit: state.filters.limit,
      };
    },
    clearSelectedHotel(state) {
      state.selectedHotel = null;
      state.error = null;
    },
    clearFormError(state) {
      state.formError = null;
    },
    clearDeleteSuccessMessage(state) {
      state.deleteSuccessMessage = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to load hotels.';
      })

      .addCase(fetchHotelById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedHotel = action.payload;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload || 'Unable to load hotel details.';
      })

      .addCase(createHotel.pending, (state) => {
        state.submitting = true;
        state.formError = null;
      })
      .addCase(createHotel.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.submitting = false;
        state.formError = action.payload?.message || 'Could not create hotel.';
      })

      .addCase(updateHotel.pending, (state) => {
        state.submitting = true;
        state.formError = null;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.submitting = false;
        state.selectedHotel = action.payload.data;
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.submitting = false;
        state.formError = action.payload?.message || 'Could not update hotel.';
      })

      .addCase(deleteHotel.pending, (state, action) => {
        state.deletingId = action.meta.arg;
        state.error = null;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.deletingId = null;
        const deletedTitle = action.payload?.data?.title || 'Hotel';
        state.deleteSuccessMessage = `"${deletedTitle}" was deleted successfully.`;
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.deletingId = null;
        state.error = action.payload || 'Failed to delete hotel.';
      });
  },
});

export const {
  setFilters,
  resetFilters,
  clearSelectedHotel,
  clearFormError,
  clearDeleteSuccessMessage,
} = hotelSlice.actions;

export default hotelSlice.reducer;
