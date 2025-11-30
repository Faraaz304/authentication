import { auth, signIn, signOut } from "@/auth"
import { redirect } from "next/navigation"

export default async function Home() {
  const session = await auth()

  // Redirect based on role
  if (session) {
    if (session.user.role === "admin") {
      redirect("/admin")
    } else if (session.user.role === "seller") {
      redirect("/seller")
    } else if (session.user.role === "user") {
      redirect("/user")
    }
  }

  return (
    <div style={{ padding: "50px", textAlign: "center" }}>
      <h1>Login Page</h1>
      
      {/* LOGIN FORM */}
      <form
        action={async (formData) => {
          "use server"
          await signIn("credentials", formData)
        }}
        style={{ display: "flex", flexDirection: "column", gap: "10px", width: "300px", margin: "0 auto" }}
      >
        <input 
          name="email" 
          type="email" 
          placeholder="Email" 
          style={{ padding: "10px" }}
          required
        />
        <input 
          name="password" 
          type="password" 
          placeholder="Password" 
          style={{ padding: "10px" }}
          required
        />
        <button type="submit" style={{ padding: "10px", background: "black", color: "white" }}>
          Log In
        </button>
      </form>

      <div style={{ marginTop: "30px", textAlign: "left", maxWidth: "300px", margin: "30px auto" }}>
        <h3>Test Accounts:</h3>
        <p><strong>Admin:</strong> admin@example.com / admin123</p>
        <p><strong>Seller:</strong> seller@example.com / seller123</p>
        <p><strong>User:</strong> user@example.com / user123</p>
      </div>
    </div>
  )
}