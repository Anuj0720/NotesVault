import { useRef, useState } from "react";
import Navbar from "../components/shared/Navbar";
import Avatar from "../components/shared/Avatar";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, updateProfile, changePassword, uploadAvatar } = useAuth();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarError("");
    setAvatarUploading(true);
    try {
      await uploadAvatar(file);
    } catch (err) {
      setAvatarError(err.message);
    } finally {
      setAvatarUploading(false);
      e.target.value = ""; // allow re-selecting the same file later
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileError("");
    setProfileMessage("");
    setProfileSaving(true);
    try {
      await updateProfile({ name, bio });
      setProfileMessage("Profile updated.");
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords don't match");
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordMessage(
        user.hasPassword ? "Password updated." : "Password set. You can now log in with it too."
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setPasswordSaving(false);
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="mx-auto max-w-xl px-6 py-10 sm:px-8">
        <h1 className="text-2xl font-semibold text-ink">Edit profile</h1>

        {/* Avatar */}
        <div className="mt-6 flex items-center gap-4">
          <Avatar user={user} size={64} />
          <div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
              className="rounded-lg border border-line px-3.5 py-1.5 text-[13px] font-medium text-ink hover:bg-surface disabled:opacity-60"
            >
              {avatarUploading ? "Uploading…" : "Change photo"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <p className="mt-1 text-[12px] text-muted">JPG, PNG or WEBP. Max 2MB.</p>
            {avatarError && (
              <p className="mt-1 text-[12px] text-status-rejected">{avatarError}</p>
            )}
          </div>
        </div>

        {/* Name + bio */}
        <form onSubmit={handleProfileSubmit} className="mt-8 rounded-2xl border border-line p-5">
          <h2 className="text-[14px] font-semibold text-ink">Profile info</h2>

          <label className="mt-4 block text-[13px] font-medium text-ink">
            Username
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none focus:border-brand-blue/50"
            />
          </label>

          <label className="mt-4 block text-[13px] font-medium text-ink">
            Email
            <input
              value={user.email}
              disabled
              className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-[14px] text-muted outline-none"
            />
            <span className="mt-1 block text-[12px] text-muted">Email can't be changed.</span>
          </label>

          <label className="mt-4 block text-[13px] font-medium text-ink">
            Short bio
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={200}
              rows={3}
              placeholder="Tell people a little about yourself"
              className="mt-1.5 w-full resize-none rounded-lg border border-line px-3 py-2 text-[14px] outline-none focus:border-brand-blue/50"
            />
            <span className="mt-1 block text-right text-[11px] text-muted">
              {bio.length}/200
            </span>
          </label>

          {profileError && (
            <p className="mt-2 text-[13px] text-status-rejected">{profileError}</p>
          )}
          {profileMessage && (
            <p className="mt-2 text-[13px] text-status-approved">{profileMessage}</p>
          )}

          <button
            type="submit"
            disabled={profileSaving}
            className="mt-4 rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60"
          >
            {profileSaving ? "Saving…" : "Save changes"}
          </button>
        </form>

        {/* Password */}
        <form onSubmit={handlePasswordSubmit} className="mt-6 rounded-2xl border border-line p-5">
          <h2 className="text-[14px] font-semibold text-ink">
            {user.hasPassword ? "Change password" : "Set a password"}
          </h2>
          {!user.hasPassword && (
            <p className="mt-1 text-[12px] text-muted">
              Your account currently only signs in with Google. Set a password to also log in directly.
            </p>
          )}

          {user.hasPassword && (
            <label className="mt-4 block text-[13px] font-medium text-ink">
              Current password
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none focus:border-brand-blue/50"
              />
            </label>
          )}

          <label className="mt-4 block text-[13px] font-medium text-ink">
            New password
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none focus:border-brand-blue/50"
            />
          </label>

          <label className="mt-4 block text-[13px] font-medium text-ink">
            Confirm new password
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none focus:border-brand-blue/50"
            />
          </label>

          {passwordError && (
            <p className="mt-2 text-[13px] text-status-rejected">{passwordError}</p>
          )}
          {passwordMessage && (
            <p className="mt-2 text-[13px] text-status-approved">{passwordMessage}</p>
          )}

          <button
            type="submit"
            disabled={passwordSaving}
            className="mt-4 rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60"
          >
            {passwordSaving
              ? "Saving…"
              : user.hasPassword
              ? "Update password"
              : "Set password"}
          </button>
        </form>
      </div>
    </div>
  );
}
