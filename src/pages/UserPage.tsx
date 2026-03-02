import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { UserInfo } from "../types/userInfo";
import fetchUserInfo from "../services/fetchUserInfo";

function UserPage() {
  const { username } = useParams<{ username: string }>();
  console.log(username);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(
    username ? { username } : null,
  );

  useEffect(() => {
    if (!username) return;
    fetchUserInfo(username)
      .then((data) => setUserInfo(data))
      .catch(() => setUserInfo(null));
  }, [username]);

  if (!userInfo) {
    return <div>User not found.</div>;
  }

  return (
    <div className="flex flex-col w-full">
      <h1 className="text-2xl font-bold mb-2">@{userInfo.username}</h1>
      <div className="mb-4 text-zinc-600 dark:text-zinc-300">
        {userInfo.bio || <span className="italic">No bio provided.</span>}
      </div>
      <div className="mb-4">
        <strong>Social Profiles:</strong>
        <ul className="list-disc ml-6">
          {userInfo.socialProfiles?.length ? (
            userInfo.socialProfiles.map((profile, idx) => (
              <li key={idx}>
                <a
                  href={profile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  {profile.platform}
                </a>
              </li>
            ))
          ) : (
            <li className="italic">None linked.</li>
          )}
        </ul>
      </div>
      <div className="mb-4">
        <strong>Interests:</strong>
        <span className="ml-2">
          {userInfo.interests?.length ? (
            userInfo.interests.join(", ")
          ) : (
            <span className="italic">Not added.</span>
          )}
        </span>
      </div>
      <div>
        <strong>Habits:</strong>
        <span className="ml-2">
          {userInfo.habits?.length ? (
            userInfo.habits.join(", ")
          ) : (
            <span className="italic">Not added.</span>
          )}
        </span>
      </div>
    </div>
  );
}

export default UserPage;
