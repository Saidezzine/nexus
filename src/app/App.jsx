import { HashRouter } from "react-router-dom";
import { SessionProvider } from "./providers/SessionProvider.jsx";
import { JourneyProvider } from "./providers/JourneyProvider.jsx";
import AppRoutes from "./router.jsx";

export default function App() {
  return (
    <SessionProvider>
      <JourneyProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </JourneyProvider>
    </SessionProvider>
  );
}
