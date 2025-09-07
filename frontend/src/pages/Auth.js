import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase";

export default function Auth() {
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Login / Register</h1>
      <button onClick={loginWithGoogle} className="bg-red-500 text-white px-4 py-2 mt-4">
        Login with Google
      </button>
    </div>
  );
}
