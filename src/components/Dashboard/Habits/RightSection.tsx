import RightSideWrapper from "../common/RightSideWrapper";

interface HabitTemplateSmallProps {
  name: string;
  category: string;
  icon_url: string;
}

function HabitTemplateSmall({
  name,
  category,
  icon_url,
}: HabitTemplateSmallProps) {
  return (
    <div className="flex items-center gap-3 p-2 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-800">
      {icon_url && (
        <img src={icon_url} alt="icon" className="w-8 h-8 rounded" />
      )}
      <div className="flex flex-col">
        <span className="font-medium text-zinc-800 dark:text-zinc-100 text-sm">
          {name}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-300">
          {category}
        </span>
      </div>
    </div>
  );
}

function YourHabitTemplates() {
  return (
    <div className="flex flex-col gap-2">
      <HabitTemplateSmall
        name="Read Book"
        category="Learning"
        icon_url="https://cdn-icons-png.flaticon.com/512/29/29302.png"
      />
      <HabitTemplateSmall
        name="Morning Run"
        category="Fitness"
        icon_url="https://cdn-icons-png.flaticon.com/512/1048/1048953.png"
      />
      <HabitTemplateSmall
        name="Meditation"
        category="Wellness"
        icon_url="https://cdn-icons-png.flaticon.com/512/3062/3062634.png"
      />
    </div>
  );
}

function HabitTemplatesYouTaken() {
  return (
    <div className="flex flex-col gap-2">
      <HabitTemplateSmall
        name="Read Book"
        category="Learning"
        icon_url="https://cdn-icons-png.flaticon.com/512/29/29302.png"
      />
      <HabitTemplateSmall
        name="Morning Run"
        category="Fitness"
        icon_url="https://cdn-icons-png.flaticon.com/512/1048/1048953.png"
      />
      <HabitTemplateSmall
        name="Meditation"
        category="Wellness"
        icon_url="https://cdn-icons-png.flaticon.com/512/3062/3062634.png"
      />
    </div>
  );
}

function HabitTemplateRightSection() {
  return (
    <div className="flex flex-col">
      <div>
        <RightSideWrapper
          heading="Your Templates"
          children={<YourHabitTemplates />}
        />
      </div>
      <div>
        <RightSideWrapper
          heading="Habits You Taken"
          children={<HabitTemplatesYouTaken />}
        />
      </div>
    </div>
  );
}

export default HabitTemplateRightSection;
