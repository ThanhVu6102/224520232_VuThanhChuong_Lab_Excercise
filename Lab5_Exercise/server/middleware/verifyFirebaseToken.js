import { getAuth } from "firebase-admin/auth";

export async function verifyFirebaseToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing token" });
  }
  try {
    req.user = await getAuth().verifyIdToken(header.slice(7));
    next();
  } catch {
    // Reject before anything reaches MongoDB.
    return res.status(401).json({ error: "Unauthorized" });
  }
}
