"use client"; // This must be a client component
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // ------------------------------------------------------
    // NEW WAY: Call NextAuth signIn
    // ------------------------------------------------------
    const result = await signIn("credentials", {
      email: email,
      password: password,
      redirect: false, // We handle redirect manually to check for errors first
    });

    if (result.error) {
      setError("Invalid email or password");
    } else {
      // Login Success!
      // No need to set localStorage. The cookie is already set.
      router.push("/dashboard"); // or wherever you want to go
      router.refresh(); // Refreshes the session on the new page
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <p style={{color: 'red'}}>{error}</p>}
      <input 
        type="email" 
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
        placeholder="Email"
      />
      <input 
        type="password" 
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
        placeholder="Password"
      />
      <button type="submit">Login</button>
    </form>
  );
}