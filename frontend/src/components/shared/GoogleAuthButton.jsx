import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../context/AuthContext";

export default function GoogleAuthButton({ onSuccess, onError }) {
  const { loginWithGoogle } = useAuth();

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          try {
            await loginWithGoogle(credentialResponse.credential);
            onSuccess?.();
          } catch (err) {
            onError?.(err.message);
          }
        }}
        onError={() => onError?.("Google sign-in failed. Please try again.")}
        width="100%"
        text="continue_with"
        shape="rectangular"
      />
    </div>
  );
}
