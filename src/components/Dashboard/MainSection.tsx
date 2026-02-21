import AddPost from "./AddPost";

function UserFeed() {
  return (
    <div className="w-full flex flex-col items-center py-6">
      <div className="w-[95%] min-h-50 bg-[#23272f] border border-gray-700 rounded-2xl p-6 shadow-md flex flex-col items-center justify-center text-gray-400 text-xl">
        <span>IMAGINE FEED HERE</span>
      </div>
    </div>
  );
}

function MainSection() {
  return (
    <div className="flex flex-col gap-6 h-full bg-[#1a1d23]">
      <AddPost />
      <UserFeed />
    </div>
  );
}

export default MainSection;
