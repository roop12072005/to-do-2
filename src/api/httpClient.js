async function handleResponse(response) {
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export async function request(path, options = {}) {
  const { headers, ...rest } = options

  const response = await fetch(`/api${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  })

  return handleResponse(response)
}
