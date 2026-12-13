import { User, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const CardUser = ({ user, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  // Don't render until user data has actually loaded — avoids
  // "Cannot read properties of null (reading 'username')"
  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      {/* Mobile: plain display, no onClick, no dropdown */}
      <div className="flex md:hidden items-center gap-2">
        <User className="border-b-fuchsia-500 border size-8 rounded-3xl text-color-1 bg-gray-400" />
        <h3 className="font-bold text-color-1 font-medium uppercase">{user.username}</h3>
      </div>

      {/* Desktop: clickable trigger + dropdown */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="hidden md:flex items-center gap-2 cursor-pointer"
      >
        <User className="border-b-fuchsia-500 border size-8 rounded-3xl text-color-1  bg-gray-400" />
        <h3 className="font-bold text-color-1 uppercase hidden md:flex">{user.username}</h3>
        <ChevronDown
          className={`size-4 text-color-1 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && children}
    </div>
  );
};

export default CardUser;