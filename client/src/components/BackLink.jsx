import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "./icons.jsx";

/**
 * The pill at the top of every inner page. `to` is a path, or -1 for "wherever
 * they came from" (home, if they opened this page directly).
 */
export default function BackLink({ to, children, className = "" }) {
  const navigate = useNavigate();
  const look = `btn btn-sm btn-white pl-3 ${className}`;

  if (to === -1) {
    const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/"));
    return (
      <button type="button" onClick={goBack} className={look}>
        <ArrowLeftIcon className="h-4 w-4" />
        {children}
      </button>
    );
  }

  return (
    <Link to={to} className={look}>
      <ArrowLeftIcon className="h-4 w-4" />
      {children}
    </Link>
  );
}
