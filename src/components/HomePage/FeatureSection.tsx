import type { ReactElement } from "react";
import { FaPeopleGroup } from "react-icons/fa6";

type FeatureItemType = {
  title: string;
  description: string;
  icon: ReactElement;
};

function FeatureItem({ title, description, icon }: FeatureItemType) {
  return (
    <div className="flex flex-row items-center justify-evenly">
      <div className="flex flex-col">
        <h1 className="text-2xl">{title}</h1>
        <p className="text-lg">{description}</p>
      </div>
      {icon}
    </div>
  );
}

function FeatureSection() {
  return (
    <div className="flex flex-col p-20 text-white text-2xl">
      <h1 className="text-4xl font-semibold pb-10">
        Why Use Lore Of Ambition?
      </h1>
      <div className="flex flex-col">
        <FeatureItem
          title="Social Benifits"
          description="Ladle Aja"
          icon={<FaPeopleGroup size={50} />}
        />
      </div>
    </div>
  );
}

export default FeatureSection;
