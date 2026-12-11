const statuses = { OPEN: "Open", IN_PROGRESS: "In progress", RESOLVED: "Resolved" };
const priorities = { LOW: "Low", NORMAL: "Normal", HIGH: "High" };
const storageKey = "support-desk-demo-v1";
const endpoint = "/api/tickets";
const byId = (id) => document.getElementById(id);

const dialog = byId("ticket-dialog");
const form = byId("ticket-form");
const feedback = byId("feedback");
const formFeedback = byId("form-feedback");
const ticketList = byId("tickets");
let tickets = [];
let demo = false;
let busy = false;

function addOptions(select, values) {
  for (const [value, label] of Object.entries(values)) select.add(new Option(label, value));
}

addOptions(byId("status-filter"), statuses);
addOptions(byId("priority-filter"), priorities);
addOptions(byId("priority"), priorities);
byId("priority").value = "NORMAL";

function refresh() {
  for (const [id, status] of [["count-open", "OPEN"], ["count-progress", "IN_PROGRESS"], ["count-resolved", "RESOLVED"]]) {
    byId(id).textContent = tickets.filter((ticket) => ticket.status === status).length;
  }
  const query = byId("search").value.trim().toLowerCase();
  const status = byId("status-filter").value;
  const priority = byId("priority-filter").value;
  const visible = tickets.filter((ticket) =>
    (!status || ticket.status === status) && (!priority || ticket.priority === priority) &&
    `${ticket.title} ${ticket.description}`.toLowerCase().includes(query));
  ticketList.replaceChildren(...visible.map(ticketRow));
  if (!visible.length) {
    const empty = document.createElement("li");
    empty.textContent = "No tickets match this view.";
    ticketList.append(empty);
  }
}

function ticketRow(ticket) {
  const row = document.createElement("li");
  const details = document.createElement("div");
  const title = document.createElement("p");
  title.className = "ticket-title";
  title.textContent = ticket.title;
  const meta = document.createElement("p");
  meta.className = "ticket-meta";
  meta.textContent = `#${ticket.id} · ${priorities[ticket.priority]} priority`;
  const description = document.createElement("p");
  description.className = "ticket-description";
  description.textContent = ticket.description;
  details.append(title, meta, description);
  const label = document.createElement("label");
  label.textContent = "Status";
  const select = document.createElement("select");
  select.setAttribute("aria-label", `Status for ticket ${ticket.id}`);
  addOptions(select, statuses);
  select.value = ticket.status;
  select.disabled = busy;
  select.addEventListener("change", () => changeStatus(ticket, select.value));
  label.append(select);
  row.append(details, label);
  return row;
}

function saveDemo(next) {
  localStorage.setItem(storageKey, JSON.stringify(next));
  tickets = next;
}

async function request(url, method, data) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new Error(problem.detail || problem.message || `Request failed (${response.status}).`);
  }
  return response.json();
}

function setBusy(value) {
  busy = value;
  byId("new-ticket").disabled = value;
  form.querySelector('button[type="submit"]').disabled = value;
  for (const select of ticketList.querySelectorAll("select")) select.disabled = value;
}

async function changeStatus(ticket, status) {
  if (busy) return;
  setBusy(true);
  try {
    if (demo) {
      saveDemo(tickets.map((item) => item.id === ticket.id ? { ...item, status } : item));
    } else {
      const updated = await request(`${endpoint}/${ticket.id}/status`, "PATCH", { status, version: ticket.version });
      tickets = tickets.map((item) => item.id === updated.id ? updated : item);
    }
    feedback.textContent = `Ticket #${ticket.id} updated.`;
  } catch (error) {
    feedback.textContent = error.message;
  } finally {
    setBusy(false);
    refresh();
    ticketList.querySelector(`select[aria-label="Status for ticket ${ticket.id}"]`)?.focus();
  }
}

byId("new-ticket").addEventListener("click", () => {
  formFeedback.textContent = "";
  dialog.showModal();
  byId("title").focus();
});
byId("cancel").addEventListener("click", () => dialog.close());
for (const id of ["search", "status-filter", "priority-filter"]) byId(id).addEventListener("input", refresh);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;
  const fields = new FormData(form);
  const title = fields.get("title").trim();
  const description = fields.get("description").trim();
  const priority = fields.get("priority");
  if (!title || !description) {
    formFeedback.textContent = "Enter a title and description.";
    return;
  }

  setBusy(true);
  try {
    if (demo) {
      const id = Math.max(0, ...tickets.map((ticket) => ticket.id)) + 1;
      saveDemo([{ id, title, description, priority, status: "OPEN" }, ...tickets]);
    } else {
      tickets = [await request(endpoint, "POST", { title, description, priority }), ...tickets];
    }
    form.reset();
    byId("priority").value = "NORMAL";
    dialog.close();
    feedback.textContent = "Ticket created.";
  } catch (error) {
    formFeedback.textContent = error.message;
  } finally {
    setBusy(false);
    refresh();
    if (!dialog.open) byId("new-ticket").focus();
  }
});

async function start() {
  setBusy(true);
  try {
    const response = await fetch(endpoint);
    if (response.status === 404) {
      demo = true;
      byId("mode").textContent = "Demo · saved in this browser";
      const sample = [
        { id: 3, title: "Reset password email does not arrive", description: "Check delivery to a test inbox.", priority: "HIGH", status: "OPEN" },
        { id: 2, title: "CSV export skips the final row", description: "Reproduce using the sample report.", priority: "NORMAL", status: "IN_PROGRESS" },
        { id: 1, title: "Update support hours", description: "The help page now lists current hours.", priority: "LOW", status: "RESOLVED" },
      ];
      tickets = JSON.parse(localStorage.getItem(storageKey) || "null") ?? sample;
    } else {
      if (!response.ok) throw new Error(`Ticket API returned ${response.status}.`);
      tickets = await response.json();
      byId("mode").textContent = "Spring Boot API";
    }
  } catch (error) {
    byId("mode").textContent = "Queue unavailable";
    feedback.textContent = error.message;
    return;
  }
  setBusy(false);
  refresh();
}

start();
