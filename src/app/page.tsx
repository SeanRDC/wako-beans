import { Closeup } from "@/components/home/Closeup";
import { Poster } from "@/components/home/Poster";
import { Species } from "@/components/home/Species";

export default function Home() {
  return (
    <>
      <Poster />
      <Closeup />
      <Species />
    </>
  );
}
