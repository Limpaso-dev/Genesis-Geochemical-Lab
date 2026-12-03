import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F8F6F2]">

      {/* NAVBAR */}
      <Navbar />

      {/* MAIN CONTENT */}
      {/* Navbar is sticky (in normal flow), so no top padding is needed here */}
      <main className="flex-grow overflow-x-clip">

        {/* Global page wrapper */}
        <div className="w-full">
          <Outlet />
        </div>

      </main>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}
