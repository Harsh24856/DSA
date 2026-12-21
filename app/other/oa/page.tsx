import { OaView } from "@/components/other/OaView";
import { OA } from "@/lib/other/oa/index.ts";

export const metadata = { title: "OA questions" };

export default function OaPage() { return <OaView subjects={OA} />; }
