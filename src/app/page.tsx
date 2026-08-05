import { Brew } from "@/components/home/Brew";
import { Closeup } from "@/components/home/Closeup";
import { Poster } from "@/components/home/Poster";
import { Process } from "@/components/home/Process";
import { Species } from "@/components/home/Species";

export default function Home() {
  return (
    <>
      <Poster />
      <Closeup />
      <Species />
      <Process />
      <Brew />
    </>
  );
}
