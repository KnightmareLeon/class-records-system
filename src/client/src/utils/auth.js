export async function checkAuth() {
  try {
    const res = await fetch("http://127.0.0.1:5000/api/auth/verify", {
      method: "GET",
      credentials: "include", // send cookies
    });

    if (!res.ok) return { authenticated: false };
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Error verifying authentication:", err);
    return { authenticated: false };
  }
}

export async function signOut() {
  try {
    await fetch("http://127.0.0.1:5000/api/auth/signout", {
      method: "POST",
      credentials: "include",
    });
    localStorage.removeItem("user");
    window.location.href = "/login";
  } catch (err) {
    console.error("Error signing out:", err);
  }
}
