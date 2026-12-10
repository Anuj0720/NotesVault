import { User } from "lucide-react";
import { api } from "../../api/client";

// api.BASE_URL is like "http://localhost:5001/api" - avatars are served
// from the server root, not under /api, so strip that segment off.
const SERVER_ROOT = api.BASE_URL.replace(/\/api\/?$/, "");

export default function Avatar({ user, size = 32 }) {
  const src = user?.profilePicture ? `${SERVER_ROOT}${user.profilePicture}` : null;

  const style = { width: size, height: size };

  if (src) {
    return (
      <img
        src={src}
        alt={user.name}
        style={style}
        className="rounded-full object-cover"
      />
    );
  }

  return (
    <div
      style={style}
      className="flex items-center justify-center rounded-full bg-surface text-muted"
    >
      <User size={size * 0.55} strokeWidth={1.75} />
    </div>
  );
}
