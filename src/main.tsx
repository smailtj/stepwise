// src/main.tsx
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./ios.css"; // 👈 add this line
import { Toaster } from "./components/ui/sonner";

createRoot(document.getElementById("root")!).render(
	<>
		<App />
		<Toaster />
	</>
);
