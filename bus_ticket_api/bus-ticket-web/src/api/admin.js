import api from '../api/client'

export const adminApi = {
  // Trips
  listTrips: () =>
    api.get('/trips/', {
      params: { include_all: 'true', ordering: '-departure_time', page_size: 100 },
    }),
  createTrip: (data) => api.post('/trips/', data),
  updateTrip: (id, data) => api.patch(`/trips/${id}/`, data),
  deleteTrip: (id) => api.delete(`/trips/${id}/`),

  // Routes
  listRoutes: () => api.get('/routes/', { params: { page_size: 100 } }),
  createRoute: (data) => api.post('/routes/', data),
  deleteRoute: (id) => api.delete(`/routes/${id}/`),

  // Buses
  listBuses: () => api.get('/buses/', { params: { page_size: 100 } }),
  createBus: (data) => api.post('/buses/', data),
  deleteBus: (id) => api.delete(`/buses/${id}/`),

  // Stations
  listStations: () => api.get('/stations/', { params: { page_size: 100 } }),
  createStation: (data) => api.post('/stations/', data),
  deleteStation: (id) => api.delete(`/stations/${id}/`),

  // Cities
  listCities: () => api.get('/cities/', { params: { page_size: 100 } }),
  createCity: (data) => api.post('/cities/', data),
  deleteCity: (id) => api.delete(`/cities/${id}/`),

  // Operators
  listOperators: () => api.get('/operators/', { params: { page_size: 100 } }),
  createOperator: (data) => api.post('/operators/', data),
  deleteOperator: (id) => api.delete(`/operators/${id}/`),

  // Bookings
  listAllBookings: () => api.get('/bookings/all/', { params: { page_size: 100 } }),
}
