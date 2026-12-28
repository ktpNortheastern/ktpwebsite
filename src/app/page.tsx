import Hero from "@/components/home/Hero";
import PresidentialWelcome, {
  type PresidentialWelcomeContent,
} from "@/components/home/PresidentialWelcome";
import Statement from "@/components/home/Statement";
import History from "@/components/home/History";
import Pillars from "@/components/home/Pillars";
import WhyRush, { type WhyRushReason } from "@/components/home/WhyRush";
import Network from "@/components/home/Network";
import FaqPreview from "@/components/home/FaqPreview";
import { getCollection, getEntry } from "@/lib/content";

export default function Home() {
  const welcome = getEntry<PresidentialWelcomeContent>(
    "home",
    "presidential-welcome"
  );
  const reasons = getCollection<WhyRushReason>("why-rush");
  return (
    <>
      <Hero />
      <PresidentialWelcome {...welcome} />
      <Statement />
      <History />
      <Pillars />
      <WhyRush reasons={reasons} />
      <Network />
      <FaqPreview />
    </>
  );
}
