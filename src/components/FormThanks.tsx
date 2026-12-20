import Link from "next/link";
import { CheckCircle2, Home } from "lucide-react";

/** What a visitor sees after a form is sent: thanks, the message, and a way back home. */
export default function FormThanks({ message, light = false }: { message: string; light?: boolean }) {
  return (
    <div className={`rounded-lg p-6 ${light ? "bg-white/10 text-white" : "bg-leaf/10 text-forest"}`}>
      <div className="flex items-start gap-3">
        <CheckCircle2 className="shrink-0" />
        <div>
          <p className="mb-1 font-head text-lg font-bold">Thank you!</p>
          <p className={light ? "text-white/90" : "text-ink/80"}>{message}</p>
        </div>
      </div>
      <Link href="/" className={`btn btn-sm mt-5 ${light ? "btn-sun" : "btn-forest"}`}>
        <Home size={16} /> Back to homepage
      </Link>
    </div>
  );
}
