/**
 * @fileoverview Contact enquiry form with Cloudflare Turnstile.
 * @module features/contact/components/form-section
 */

import pages from "@/components/page/pages.module.css";
import { EnrolForm } from "@/features/home/components/enrol-section";
import { ChannelsSection } from "@/features/contact/components/channels-section";
import layout from "@/styles/layout.module.css";
import styles from "@/features/contact/components/form-section.module.css";

/**
 * Rocket cards on the left, the home enrolment card on the right.
 *
 * @returns Form section.
 */
export function FormSection() {
  return (
    <section id="form" className={`${pages.section} ${layout.g}`}>
      <div className={`${layout.in} ${styles.layout}`}>
        <ChannelsSection />
        <EnrolForm
          heading={false}
          endpoint="/api/contact"
          title={
            <>
              Send the <em className="it">form</em>
            </>
          }
        />
      </div>
    </section>
  );
}
