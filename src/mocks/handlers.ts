import { http, HttpResponse } from "msw";
import { setupWorker } from "msw/browser";

export const handlers = [
  http.get("/api/policies/:policyId/stage", ({ params }) => {
    const { policyId } = params;
    if (policyId === "123") {
      return HttpResponse.json("In Review");
    }
    if (policyId === "456") {
      return HttpResponse.json("Approved");
    }
    return HttpResponse.json("Not Found", { status: 404 });
  }),

  http.get("/api/policies/:policyId/completed", ({ params }) => {
    const { policyId } = params;
    if (policyId === "123") {
      return HttpResponse.json(false);
    }
    if (policyId === "456") {
      return HttpResponse.json(true);
    }
    return HttpResponse.json(null, { status: 404 });
  }),

  http.delete("/api/policies/:policyId/cache", () => {
    console.log("Cache cleared");
    return new HttpResponse(null, { status: 204 });
  }),

  http.post("/api/subscribe", async ({ request }) => {
    const body = await request.json();
    console.log("Subscription request:", body);
    return HttpResponse.json({ message: "Subscribed successfully" });
  }),

  http.get("/api/health", () => {
    return HttpResponse.json({ status: "UP" });
  }),
];

export const worker = setupWorker(...handlers);
