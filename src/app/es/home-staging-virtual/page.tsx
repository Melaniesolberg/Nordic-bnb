import ServicePage from "@/components/pages/service-page";
import { getContent } from "@/content";
import { pageMetadata } from "@/content/metadata";

const seo = getContent("es").seo.virtualStaging;

export const metadata = pageMetadata("es", "virtualStaging", {
  title: seo.title,
  description: seo.description,
  absoluteTitle: true,
});

export default function Page() {
  return <ServicePage locale="es" service="virtualStaging" />;
}
