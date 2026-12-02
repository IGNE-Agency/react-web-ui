import "./scss.scss";
import { createRoot } from "react-dom/client";

createRoot(document.body).render(
	<button type="button" className="fixture-control">
		<span className="fixture-hidden">Save</span>
	</button>,
);
