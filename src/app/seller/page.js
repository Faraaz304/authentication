import { auth } from "@/auth"; // Import the auth helper

export default async function SellerDashboard() {
  // 1. Get the session (replaces localStorage.getItem)
  const session = await auth();

  // If middleware is working, session should always exist here.
  // But good to check just in case.
  if (!session) return <div>Please log in</div>;

  const { id: userId, accessToken } = session.user;

  // 2. Fetch data from your backend
  // We pass the Token in headers (Authorization)
  // We can also pass the userId if your API needs it in the URL
  const res = await fetch(`YOUR_BACKEND_URL/api/products?sellerId=${userId}`, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}` // Attach the secure token
    },
    cache: "no-store" // Ensure we always get fresh data
  });

  const products = await res.json();

  return (
    <div>
      <h1>Welcome Seller {userId}</h1>
      <div className="product-list">
        {products.map((product) => (
          <div key={product.id}>{product.name}</div>
        ))}
      </div>
    </div>
  );
}