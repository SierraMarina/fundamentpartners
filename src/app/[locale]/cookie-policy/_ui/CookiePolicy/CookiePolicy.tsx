import RichTextRenderer from "@/components/RichTextRenderer";
import type { RichText } from "@/types";

type CookiePolicyProps = {
  content: RichText;
};

const CookiePolicy = ({ content }: CookiePolicyProps) => {
  return (
    <section className="w-11/12 max-w-7xl py-32 mx-auto de:py-40">
      <RichTextRenderer richText={content} />
    </section>
  );
};

export default CookiePolicy;
