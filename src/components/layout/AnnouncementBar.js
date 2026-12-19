import Link from "next/link";
import CurrencySelector from "./CurrencySelector";

export default function AnnouncementBar({ role }) {
  return (
    <div className="bg-topbar text-white text-xs tracking-widest uppercase border-b border-white/20">
      <div className="padding py-2.5 flex items-center justify-between">
        <div className="w-28 hidden sm:flex items-center">
          <CurrencySelector />
        </div>
        <p className="flex-1 text-center font-light">Free worldwide shipping</p>
        {(role === "admin" || role === "employee") && (
          <Link href="/me" className="w-28 text-right hidden sm:block font-light hover:opacity-80 transition-opacity">
            My Account
          </Link>
        )}
        {(!role || role === "customer") && <div className="w-28" />}
      </div>
    </div>
  );
}
