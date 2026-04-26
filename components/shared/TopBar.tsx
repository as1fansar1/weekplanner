import Link from "next/link";
import { signOut } from "@/lib/auth";

export function TopBar({ identity }: { identity?: string | null }) {
  return (
    <header className="border-b border-gray-200 bg-white px-8 py-3 flex items-center gap-6">
      <Link
        href="/dashboard"
        className="text-[15px] font-semibold tracking-tight text-gray-900 hover:text-gray-600 transition-colors"
      >
        weekplanner
      </Link>

      {identity && (
        <p className="text-[13px] italic text-gray-500 truncate">
          &ldquo;{identity}&rdquo;
        </p>
      )}

      <div className="ml-auto flex items-center gap-5">
        <Link
          href="/quarter"
          className="text-[12px] text-gray-500 hover:text-gray-900 transition-colors font-mono"
        >
          quarter
        </Link>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="text-[12px] text-gray-400 hover:text-gray-700 transition-colors font-mono"
          >
            sign out
          </button>
        </form>
      </div>
    </header>
  );
}
