const API_BASE_URL = '/api/bugs';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function requestApi(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  });
  const content = response.status === 204 ? '' : await response.text();
  let data = null;
  if (content) {
    try {
      data = JSON.parse(content);
    } catch {
      throw new ApiError('The server returned an invalid response', response.status);
    }
  }

  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed with status ${response.status}`, response.status);
  }

  return { data, status: response.status };
}

async function request(method, path, body) {
  return requestApi(`${API_BASE_URL}${path}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
};

export const bugApi = {
  create: (bugData) => api.post('/', bugData),
  getAll: () => api.get('/'),
  getById: (id) => api.get(`/${id}`),
  updateStatus: (id, status) => api.put(`/${id}`, { status }),
  delete: (id) => api.delete(`/${id}`),
  analyze: (id, code, errorMessage) => 
    api.post(`/${id}/analyze`, { codeSnippet: code, errorMessage }),
};

export default api;