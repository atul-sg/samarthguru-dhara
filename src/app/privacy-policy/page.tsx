import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHead, Section } from "@/components/ui";

export const metadata: Metadata = pageMeta("/privacy-policy/");

export default function PrivacyPage() {
  return (
    <>
      <PageHead crumbs={[{ label: "Privacy Policy" }]} eyebrow="Samarthguru Dhara (formerly Osho Nanak Dhyan Mandir)" title="Privacy Policy" />
      <Section>
        <div className="mx-auto grid max-w-3xl gap-5 text-[1.05rem] text-muted [&_h2]:mt-4 [&_h2]:text-2xl [&_h2]:text-forest">
          <p>
            This privacy policy sets out how Samarthguru Dhara uses and protects any information that you provide when using this website.
            Samarthguru Dhara is committed to ensuring that your privacy is protected. Should we ask you to provide certain information by
            which you can be identified when using this website, you can be assured that it will only be used in accordance with this privacy
            statement.
          </p>
          <p>
            Samarthguru Dhara may update this policy from time to time by modifying this page. You should check this page periodically to
            ensure that you are aware of any changes. This policy is effective from 1-June-2020.
          </p>
          <h2>Shipping &amp; Delivery Policy</h2>
          <p>
            Delivery of our services will be confirmed on your mail ID as specified during registration. For any issues in utilizing our
            services you may contact our helpdesk.
          </p>
          <h2>Refund Policy</h2>
          <p>Samarthguru Dhara does not offer refunds for any services provided.</p>
          <h2>Cancellation &amp; Refund Policy</h2>
          <p>
            Samarthguru Dhara is committed to supporting seekers to the fullest extent possible and, therefore, follows a strict
            no-cancellation policy. No cancellation requests will be entertained, and no refunds will be issued under any circumstances.
          </p>
        </div>
      </Section>
    </>
  );
}
