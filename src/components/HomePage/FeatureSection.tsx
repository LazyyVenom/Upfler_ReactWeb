import type { ReactElement } from "react";
import { FaPeopleGroup } from "react-icons/fa6";

type FeatureItemType = {
  title: string;
  description: string;
  icon: ReactElement;
  img_url: string;
};

function FeatureItem({ title, description, icon, img_url }: FeatureItemType) {
  return (
    <div className="flex flex-row items-center justify-evenly border py-10 mx-10">
      <div className="flex flex-row gap-3">
        {icon}
        <div className="flex flex-col">
          <h1 className="text-2xl">{title}</h1>
          <p className="text-lg">{description}</p>
        </div>
      </div>
      <img src={img_url} alt={title + "IMG"} />
      
    </div>
  );
}

function FeatureSection() {
  return (
    <div className="flex flex-col p-20 text-white text-2xl min-w-full justify-center">
      <h1 className="text-4xl font-semibold pb-10">
        Why Use Lore Of Ambition?
      </h1>
      <div className="flex flex-col">
        <FeatureItem
          title="Social Benifits"
          description="Ladle Aja"
          icon={<FaPeopleGroup size={50} />}
          img_url=""
        />
      </div>
    </div>
  );
}

export default FeatureSection;
