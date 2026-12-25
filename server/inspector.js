// QUERY INSPECTOR
// The MongoDB driver can announce every command it sends ("command monitoring").
// We listen to those announcements and remember the last 20, so the app can show them.
// Nothing here changes the queries. It only watches them.
import { ObjectId } from "mongodb";

const MAX_QUERIES = 20;
const queries = []; // newest first, kept in memory, not in the database
const running = new Map(); // commands that have started but not finished
const openCursors = new Map(); // finds that still have more documents to send
let nextId = 1;

export function getQueries() {
  return queries;
}

export function watchQueries(client) {
  client.on("commandStarted", ({ requestId, commandName, command }) => {
    // MongoDB sends big results in batches. getMore asks for the next batch.
    if (commandName === "getMore") {
      const entry = openCursors.get(String(command.getMore));
      if (entry) running.set(requestId, entry);
      return;
    }

    const description = describe(commandName, command);
    if (!description) return; // ignore the driver's own housekeeping commands
    running.set(requestId, { id: nextId++, ...description, time: new Date(), ms: 0, count: 0 });
  });

  client.on("commandSucceeded", ({ requestId, commandName, duration, reply }) => {
    const entry = running.get(requestId);
    if (!entry) return;
    running.delete(requestId);

    entry.ms += duration;
    if (reply.cursor) {
      entry.count += (reply.cursor.firstBatch ?? reply.cursor.nextBatch).length;
      const cursorId = String(reply.cursor.id);
      if (cursorId === "0") forgetCursor(entry); // 0 means there is nothing left to send
      else openCursors.set(cursorId, entry);
    } else {
      entry.count = reply.n ?? null; // documents inserted, matched or deleted
    }
    if (commandName !== "getMore") save(entry);
  });

  client.on("commandFailed", ({ requestId, duration, failure }) => {
    const entry = running.get(requestId);
    if (!entry) return;
    running.delete(requestId);
    forgetCursor(entry);
    entry.ms += duration;
    entry.error = failure.message;
    if (!queries.includes(entry)) save(entry);
  });
}

function save(entry) {
  queries.unshift(entry);
  queries.length = Math.min(queries.length, MAX_QUERIES);
}

function forgetCursor(entry) {
  for (const [id, saved] of openCursors) {
    if (saved === entry) openCursors.delete(id);
  }
}

// Turns the driver's raw command back into the method we wrote in server.js.
function describe(name, command) {
  const write = (method, ...values) => ({
    method,
    text: `db.${command[name]}.${method}(${values.map(toShell).join(", ")})`,
  });

  if (name === "find") {
    return write(command.limit === 1 ? "findOne" : "find", command.filter);
  }
  if (name === "insert") {
    return command.documents.length === 1
      ? write("insertOne", command.documents[0])
      : write("insertMany", command.documents);
  }
  if (name === "update") return write("updateOne", command.updates[0].q, command.updates[0].u);
  if (name === "delete") return write("deleteOne", command.deletes[0].q);
  if (name === "createIndexes") return write("createIndex", command.indexes[0].key);
  if (name === "aggregate") {
    // The driver carries out countDocuments() as a small aggregation that adds up "n".
    const isCount = command.pipeline.at(-1)?.$group?.n;
    return isCount ? write("countDocuments") : write("aggregate", command.pipeline);
  }
  return null;
}

// Writes a value the way you would type it in mongosh.
function toShell(value) {
  if (value instanceof ObjectId) return `ObjectId("${value}")`;
  if (value instanceof Date) return `ISODate("${value.toISOString()}")`;
  if (typeof value === "string") {
    return JSON.stringify(value.length > 80 ? value.slice(0, 80) + "…" : value);
  }
  if (value instanceof Map) return toShell(Object.fromEntries(value)); // index keys are a Map
  if (Array.isArray(value)) return `[${value.map(toShell).join(", ")}]`;
  if (value && typeof value === "object") {
    const fields = Object.entries(value).map(([key, item]) => {
      const name = /^[\w$]+$/.test(key) ? key : JSON.stringify(key); // "sections.title" needs quotes
      return `${name}: ${toShell(item)}`;
    });
    return fields.length ? `{ ${fields.join(", ")} }` : "{}";
  }
  return String(value);
}
