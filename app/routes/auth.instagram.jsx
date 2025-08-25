import { json } from "@remix-run/node";

// Placeholder route for future Instagram OAuth flow.
export const loader = async () => {
  return json({
    status: "pending",
    message: "Instagram OAuth non encore implémenté",
  });
};

export default function InstagramAuthPlaceholder() {
  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Connexion Instagram</h1>
      <p>Le flux OAuth Instagram n'est pas encore implémenté.</p>
      <p>
        Ajoutez plus tard la redirection vers Instagram ici. (Route:{" "}
        <code>/auth/instagram</code>)
      </p>
    </div>
  );
}
