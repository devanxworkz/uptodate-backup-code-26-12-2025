// import { useState } from "react";

// export default function CommandSender() {
//   const [selectedCommand, setSelectedCommand] = useState("");
//   const [form, setForm] = useState({
//     vinNumber: "",
//     clientId: "",
//   });

//   const [status, setStatus] = useState("");

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const sendCommand = async (value) => {
//     setStatus("Sending...");

//     const payload = {
//       vinNumber: form.vinNumber,
//       commandType: "POWER", // ✅ automatically set in background
//       value: value,         // 1 or 0
//       clientId: form.clientId,
//     };

//     try {
//       const res = await fetch(
//         "https://sb.rivotmotors.com/scooter/command",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         }
//       );

//       const data = await res.json();

//       if (!res.ok) {
//         setStatus("Error: " + JSON.stringify(data));
//         return;
//       }

//       setStatus("Success: " + JSON.stringify(data));
//     } catch (err) {
//       setStatus("Error: " + err.message);
//     }
//   };

//   return (
//     <div style={styles.page}>
//       <div style={styles.form}>
//         <h2 style={styles.title}>Send Vehicle Command</h2>

//         {/* 🔽 Command Selector */}
//         <label style={styles.label}>Command</label>
//         <select
//           style={styles.input}
//           value={selectedCommand}
//           onChange={(e) => setSelectedCommand(e.target.value)}
//         >
//           <option value="">Select Command</option>
//           <option value="SCOOTER_POWER">Scooter On / Off</option>
//           <option value="SIM_DATA">SIM Data</option>
//           <option value="AIRPLANE">Airplane Mode</option>
//           <option value="CAN">CAN Command</option>
//           <option value="REBOOT">Receive Reboot</option>
//         </select>

//         {/* ✅ Scooter ON/OFF UI */}
//         {selectedCommand === "SCOOTER_POWER" && (
//           <>
//             <label style={styles.label}>VIN Number</label>
//             <input
//               style={styles.input}
//               name="vinNumber"
//               value={form.vinNumber}
//               onChange={handleChange}
//               placeholder="WHITEBOARDG"
//               required
//             />

//             <label style={styles.label}>Client ID</label>
//             <input
//               style={styles.input}
//               name="clientId"
//               value={form.clientId}
//               onChange={handleChange}
//               placeholder="ANDROID_DEVICE_ID"
//               required
//             />

//             {/* 🔘 ON / OFF Buttons */}
//             <div style={styles.buttonRow}>
//               <button
//                 style={{ ...styles.button, background: "#22c55e" }}
//                 onClick={() => sendCommand("1")}
//               >
//                 ON
//               </button>

//               <button
//                 style={{ ...styles.button, background: "#ef4444" }}
//                 onClick={() => sendCommand("0")}
//               >
//                 OFF
//               </button>
//             </div>
//           </>
//         )}

//         {status && <p style={styles.status}>{status}</p>}
//       </div>
//     </div>
//   );
// }
