import { FaLink } from "react-icons/fa";
import { useToastStore } from "@/shared/store/toastStore";

export async function copyLink(path: string): Promise<void> {
  const push = useToastStore.getState().push;
  try {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    push({ icon: <FaLink size={11} />, text: "Link copied" });
  } catch {
    push({ text: "Could not copy link" });
  }
}
