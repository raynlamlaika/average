const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001'

export async function registerAccount(payload) {
  return callApi('/auth/register', { method: 'POST', body: payload })
}

export async function loginAccount(payload) {
  return callApi('/auth/login', { method: 'POST', body: payload })
}

export async function callApi(path, { method = 'GET', body, token } = {}) {
  console.log(`Calling API: ${method} ${path}`, body, token);
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const text = await response.text()
  let result = text
  try {
    result = text ? JSON.parse(text) : null
  } catch {
    // Keep plain text responses readable in the console.
  }
  if (!response.ok) {
    const message = typeof result === 'object' && result !== null
      ? result.message || JSON.stringify(result)
      : result
    throw new Error(message || `Request failed (${response.status})`)
  }
  return result
}
