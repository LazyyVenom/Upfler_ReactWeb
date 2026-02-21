import AddPost from "./AddPost";
import UserFeed from "./UserFeed";

function MainSection() {
  return (
    <div className="flex flex-col gap-6 h-full bg-[#1a1d23]">
      <AddPost />
      <UserFeed />
    </div>
  );
}

export default MainSection;
