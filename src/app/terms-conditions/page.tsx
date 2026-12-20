import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section } from "@/components/ui";

export const metadata: Metadata = pageMeta("/terms-conditions/");

export default function TermsPage() {
  return (
    <>
      <PageHead crumbs={[{ label: "Terms & Conditions" }]} eyebrow="Samarthguru Dhara" title="Terms & Conditions" />
      <Section>
        <div className="mx-auto grid max-w-3xl gap-5 text-[1.05rem] text-muted [&_h2]:mt-4 [&_h2]:text-2xl [&_h2]:text-forest">
          <h2>About these terms</h2>
          <p>
            Welcome to our website. If you continue to browse and use this website, you agree to comply with and be bound by the following
            terms and conditions of use, which, together with our privacy policy, govern Samarthguru Dhara’s relationship with you in
            relation to this website. The term ‘Samarthguru Dhara’ or ‘us’ or ‘we’ refers to the owner of the website. Our registered office
            is at N.H.1, 50th Milestone, GT Road, Murthal Sonepat. The term ‘you’ refers to the user or viewer of our website.
          </p>
          <h2>Use of this website</h2>
          <p>The use of this website is subject to the following terms of use:</p>
          <ul className="grid list-disc gap-3 pl-6">
            <li>The content of the pages of this website is for your general information and use only. It is subject to change without notice.</li>
            <li>
              Neither we nor any third parties provide any warranty or guarantee as to the accuracy, timeliness, performance, completeness, or
              suitability of the information and materials found or offered on this website for any particular purpose. You acknowledge that
              such information and materials may contain inaccuracies or errors, and we expressly exclude liability for any such inaccuracies
              or errors to the fullest extent permitted by law.
            </li>
            <li>
              Your use of any information or materials on this website is entirely at your own risk, for which we shall not be liable. It
              shall be your own responsibility to ensure that any products, services, or information available through this website meet your
              specific requirements.
            </li>
          </ul>
          <h2>Copyright and trademarks</h2>
          <ul className="grid list-disc gap-3 pl-6">
            <li>
              This website contains material that is owned by or licensed to us. This material includes, but is not limited to, the design,
              layout, look, appearance, and graphics. Reproduction is prohibited other than in accordance with the copyright notice, which
              forms part of these terms and conditions.
            </li>
            <li>All trademarks reproduced in this website that are not the property of, or licensed to, the operator are acknowledged on the website.</li>
            <li>Unauthorized use of this website may give rise to a claim for damages and/or be a criminal offense.</li>
          </ul>
        </div>
      </Section>
    </>
  );
}
