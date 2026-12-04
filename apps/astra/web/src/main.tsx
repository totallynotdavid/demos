import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { selectBackend } from "./data";
import { Root } from "./Root";

import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");

createRoot(root).render(
  <StrictMode>
    <Root backend={selectBackend()} />
  </StrictMode>,
);
