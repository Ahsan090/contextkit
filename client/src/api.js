const API_URL = "http://localhost:5000/api";

// MongoDB doesn't force every document to have the same fields, so one added by
// hand in Compass may be missing some. This fills the gaps so the page still works.
export function fillMissing(context) {
  return {
    name: "Untitled",
    category: "No category",
    description: "",
    tags: [],
    sections: [],
    createdAt: null,
    ...context,
  };
}

// Lets the Query Inspector know when the app has just used the database.
const listeners = new Set();
export function onQueriesRan(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Sends a request to the Express server and returns the JSON reply.
export async function api(path, method = "GET", body) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check that it's running on port 5000.");
  }

  const data = await response.json();
  if (path !== "/queries") listeners.forEach((listener) => listener());
  if (!response.ok) throw new Error(data.error);
  return data;
}
