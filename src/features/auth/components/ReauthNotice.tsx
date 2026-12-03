import { useAuthStore } from "@/features/auth/store/authStore";
import { Button } from "@/shared/components/Button";

function ReauthNotice() {
  const signInAgain = () => {
    useAuthStore
      .getState()
      .expireSession("Sign in again to confirm it's you, then retry the change.");
  };

  return (
    <div className="flex flex-col gap-2 text-sm text-ui-danger">
      <span>For your security, please sign in again before making this change.</span>
      <Button type="button" variant="outline" size="sm" onClick={signInAgain}>
        Sign in again
      </Button>
    </div>
  );
}

export default ReauthNotice;
