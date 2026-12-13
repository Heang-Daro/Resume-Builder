import { LogOut } from "lucide-react";

const CardButtonLogOut = ({ onClick, className = "" }) => {
  return (
    <div
      className={`${className} mt-2 w-32 rounded-lg shadow-xl overflow-hidden z-50`}
      style={{ background: "var(--gradient-primary)" }}
    >
      <button
        onClick={onClick}
        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-white hover:bg-black/10 transition-colors"
      >
        <LogOut size={16} />
        Logout
      </button>
    </div>
  );
};

export default CardButtonLogOut;