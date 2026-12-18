
const API_BASE_URL = "http://localhost:8000/api";


async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail = data.detail;

      const message =
        typeof detail === "string"
          ? detail
          : detail?.message ||
            detail?.error ||
            `Request failed with status ${response.status}.`;

      throw new Error(message);
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the backend. Make sure the FastAPI server is running."
      );
    }

    throw error;
  }
}


// Start product research
export async function startResearch(query) {
  return apiRequest("/research", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}

// Fetch research history
export async function getResearchHistory() {
  return apiRequest("/history");
}

// Fetch a particular research report
export async function getResearchById(researchId) {
  return apiRequest(`/history/${researchId}`);
}

// Delete a research record (kept for future use)
export async function deleteResearch(researchId) {
  return apiRequest(`/history/${researchId}`, {
    method: "DELETE",
  });
}
