interface UserAvatarProps {
  user: { firstName: string; lastName: string; profilePhotoUrl?: string | null };
  size?: number;
}

export function UserAvatar({ user, size = 32 }: UserAvatarProps) {
  const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

  if (user.profilePhotoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- photos are served from /uploads by the backend
    return (
      <img
        src={user.profilePhotoUrl}
        alt={`${user.firstName} ${user.lastName}`}
        className="rounded-full border border-base object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-inverted font-medium text-inverted"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials || "?"}
    </div>
  );
}
