import { useState } from "react";

export default function SendCommandForm() {
  const [form, setForm] = useState({
    vinNumber: "",
    commandType: "",
    value: "",
    clientId: "",
  });

  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Sending...");

    try {
      const res = await fetch("https://sb.rivotmotors.com/scooter/command", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(form),
});

      if (!res.ok) {
        const errorData = await res.json();
        setStatus("Error: " + JSON.stringify(errorData));
        return;
      }

      const data = await res.json();
      setStatus("Success: " + JSON.stringify(data));
    } catch (err) {
      setStatus("Error sending command: " + err.message);
    }
  };

  return (
    <div style={styles.page}>
      <form style={styles.form} onSubmit={handleSubmit}>
        <h2 style={styles.title}>Send Vehicle Command</h2>

        <label style={styles.label}>VIN Number</label>
        <input
          style={styles.input}
          name="vinNumber"
          value={form.vinNumbe}
          onChange={handleChange}
          placeholder="WHITEBOARDG"
          required
        />

        <label style={styles.label}>Command Type</label>
        <input
          style={styles.input}
          name="commandType"
          value={form.command}
          onChange={handleChange}
          placeholder="POWER"
          required
        />

        <label style={styles.label}>Value</label>
        <input
          style={styles.input}
          name="value"
          value={form.value}
          onChange={handleChange}
          placeholder="1"
          required
        />

        <label style={styles.label}>Client ID</label>
        <input
          style={styles.input}
          name="clientId"
          value={form.client}
          onChange={handleChange}
          placeholder="ANDROID_DEVICE_ID"
          required
        />

        <button style={styles.button} type="submit">
          Send Command
        </button>

        {/* {status && <p style={styles.status}>{status}</p>} */}
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#000", // black background
    fontFamily: "Arial, sans-serif",
  },
  form: {
    background: "#1a1a1a", // dark container
    padding: 24,
    borderRadius: 10,
    width: "100%",
    maxWidth: 400,
    boxShadow: "0 4px 12px rgba(255,165,0,0.3)", // subtle orange glow
    color: "#fff",
  },
  title: {
    textAlign: "center",
    marginBottom: 20,
    color: "#FFA500", // orange
  },
  label: {
    display: "block",
    marginTop: 12,
    fontWeight: 600,
    color: "#FFA500",
  },
  input: {
    width: "100%",
    padding: 10,
    marginTop: 6,
    borderRadius: 6,
    border: "1px solid #FFA500",
    background: "#000",
    color: "#FFA500",
    fontSize: 14,
  },
  button: {
    marginTop: 20,
    width: "100%",
    padding: 12,
    background: "#FFA500",
    color: "#000",
    border: "none",
    borderRadius: 8,
    fontSize: 16,
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.2s",
  },
  status: {
    marginTop: 16,
    fontSize: 14,
    textAlign: "center",
    color: "#FFA500",
    wordBreak: "break-word",
  },
};