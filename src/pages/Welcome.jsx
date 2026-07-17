import { Navigate, useLocation } from "react-router-dom";

/**
 * Legacy entry point. Auth is now simple JWT login/register (no more
 * platform SSO token in the URL), so this just forwards to /login while
 * preserving an "expired" flag if present.
 */
export default function Welcome() {
  const location = useLocation();
  const target = location.search ? `/login${location.search}` : "/login";
  return <Navigate to={target} replace />;
}
