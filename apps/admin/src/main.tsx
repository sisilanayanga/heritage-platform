import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

function AdminApp() {
  return (
    <main className="page">
      <h1>Heritage Admin Portal</h1>
      <p>Tenant operations and governance controls.</p>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AdminApp />
  </React.StrictMode>
);
