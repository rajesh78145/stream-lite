import { FiMail } from "react-icons/fi";

const getInitials = (name = "") => {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (!words.length) {
    return "U";
  }

  if (words.length === 1) {
    return words[0].slice(0, 1).toUpperCase();
  }

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const ProfileHeader = ({ profile, planColor }) => {
  return (
    <section className="rounded-2xl border theme-border theme-surface p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <div
          className="
            flex
            h-16
            w-16
            shrink-0
            items-center
            justify-center
            overflow-hidden
            rounded-full
            text-lg
            font-bold
          "
          style={{
            background: `${planColor}18`,
            color: planColor,
            border: `2px solid ${planColor}`,
          }}
        >
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name || "Profile"}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(profile.full_name)
          )}
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold">
            {profile.full_name || "User"}
          </h2>

          <div className="mt-1 flex min-w-0 items-center gap-2 text-sm theme-text-secondary">
            <FiMail size={15} className="shrink-0" />

            <span className="truncate">{profile.email}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProfileHeader;