import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import BottomNav from "./BottomNav.jsx";
import { useJourney } from "../../app/providers/JourneyProvider.jsx";

export default function AppLayout() {
  const { status } = useJourney();
  return (
    <div className={`app mode-${status.urgency}`}>
      <Header />
      <main className="content">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
