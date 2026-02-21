import AddPost from "./AddPost";
import UserFeed from "./UserFeed";

function MainSection() {
  return (
    <div className="flex flex-col gap-6 h-full bg-white dark:bg-zinc-900 transition-colors duration-200">
      <AddPost />
      <UserFeed />
    </div>
  );
}

export default MainSection;
