export default function App() {
  return (
    <main style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      <h1>School Timetable Generator</h1>
      <p>Frontend scaffold is running.</p>
      <p>API URL: {import.meta.env.VITE_API_URL || "not set"}</p>
    </main>
  );
}
