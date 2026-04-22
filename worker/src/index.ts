import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => {
  return c.json({
    service: "worker",
    message: "Worker scaffold is running",
  });
});

export default app;
