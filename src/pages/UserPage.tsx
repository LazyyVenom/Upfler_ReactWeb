import { useParams } from "react-router-dom";

function UserPage() {
  const { username } = useParams();
  return (
    <div>
      username = {username}
      LADLE LOGO KI SENA
      <div>Bio, Social Media Profiles,</div>
      <div>Interests, habits etc should be added</div>
    </div>
  );
}

export default UserPage;
