
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { LucideStore, Menu, MenuSquareIcon, SettingsIcon, Store, User, User2 } from "lucide-react";
import { ClientsIcon, ClientsIconActive, HisobotIcon, HisobotIconActive, HomeIcon, HomeIconActive, SettingsIconActive } from "../assets/icons";

import { paths } from "../hooks/paths";



const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [active, setActive] = useState("");

  useEffect(() => {
    const path = location.pathname;
    if (path === "/") {
      setActive("asosiy");
    } else if (path === paths.menu) {
      setActive("clients");
    } else if (path === paths.services) {
      setActive("hisobot");
    } else if (path === "/settings") {
      setActive("settings");
    }
  }, [location.pathname]);

  return (
    <footer className="fixed bottom-1 left-1 right-1 bg-white/50 backdrop-blur-md flex justify-around items-center h-16 rounded-xl shadow-lg z-50">
      <div
        onClick={() => {
          navigate("/");
          setActive("asosiy");
        }}
        className={`flex cursor-pointer ${
          active === "asosiy" ? "text-[#3478F7]" : "text-[#637D92]"
        } flex-col items-center p-2`}
      >
        {active === "asosiy" ? <HomeIconActive /> : <HomeIcon />}
        <p className="text-xs">Asosiy</p>
      </div>

      <div
        onClick={() => {
          navigate(paths.menu);
          setActive("clients");
        }}
        className={`flex cursor-pointer ${
          active === "clients" ? "text-[#3478F7]" : "text-[#637D92]"
        } flex-col items-center p-2`}
      >
        {active === "clients" ? <MenuSquareIcon /> : <Menu />}
        <p className="text-xs">Menyu</p>
      </div>

      <div
        onClick={() => {
          navigate(paths.services);
          setActive("hisobot");
        }}
        className={`flex cursor-pointer ${
          active === "hisobot" ? "text-[#3478F7]" : "text-[#637D92]"
        } flex-col items-center p-2`}
      >
        {active === "hisobot" ? <Store /> : <LucideStore />}
        <p className="text-xs">Do'kon</p>
      </div>

      <div
        onClick={() => {
          navigate("/settings");
          setActive("settings");
        }}
        className={`flex cursor-pointer ${
          active === "settings" ? "text-[#3478F7]" : "text-[#637D92]"
        } flex-col items-center p-2`}
      >
        {active === "settings" ? <User2 /> : <User2 />}
        <p className="text-xs">Profil</p>
      </div>
    </footer>
  );
};

export default Footer;