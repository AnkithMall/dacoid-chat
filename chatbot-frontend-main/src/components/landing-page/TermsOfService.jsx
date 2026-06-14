import React from "react";
import HomeHeader from "./Home-Header";
import { HashLink } from "react-router-hash-link";

const TermsOfService = () => {
  return (
    <div className="flex flex-col h-screen bg-gray-50 text-[#667085]">
      {/* Header */}
      <HomeHeader />

      {/* Scrollable Content Wrapper */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-8 lg:px-10">
          {/* Title */}
          <h1 className="text-3xl font-bold text-black mb-6">Terms of Use</h1>

          {/* Last Updated */}
          <p className="text-sm text-gray-600 mb-8">
            <strong>Last updated:</strong> March 17, 2025
          </p>

          {/* Agreement Section */}
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              Agreement to Our Legal Terms
            </h2>
            <p className="text-sm leading-relaxed">
              We are Dacoid Labs LLC ("Company," "we," "us," "our"), a company
              registered in Wyoming, United States at 30 N Gould St Ste R,
              Sheridan, WY 82801.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              We operate the website{" "}
              <a
                href="http://dacoidchat.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline"
              >
                http://dacoidchat.com
              </a>{" "}
              (the "Site"), as well as any other related products and services
              that refer or link to these legal terms (the "Legal Terms")
              (collectively, the "Services").
            </p>
            <p className="text-sm leading-relaxed mt-4">
              You can contact us by email at{" "}
              <a
                href="mailto:support@dacoidchat.com"
                className="text-blue-500 hover:underline"
              >
                support@dacoidchat.com
              </a>{" "}
              or by mail to 30 N Gould St Ste R, Sheridan, WY 82801, United
              States.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              These Legal Terms constitute a legally binding agreement made
              between you, whether personally or on behalf of an entity ("you"),
              and Dacoid Labs LLC, concerning your access to and use of the
              Services. You agree that by accessing the Services, you have
              read, understood, and agreed to be bound by all of these Legal
              Terms.{" "}
              <strong>
                IF YOU DO NOT AGREE WITH ALL OF THESE LEGAL TERMS, THEN YOU ARE
                EXPRESSLY PROHIBITED FROM USING THE SERVICES AND YOU MUST
                DISCONTINUE USE IMMEDIATELY.
              </strong>
            </p>
            <p className="text-sm leading-relaxed mt-4">
              Supplemental terms and conditions or documents that may be posted
              on the Services from time to time are hereby expressly
              incorporated herein by reference. We reserve the right, in our
              sole discretion, to make changes or modifications to these Legal
              Terms from time to time. We will alert you about any changes by
              updating the "Last updated" date of these Legal Terms, and you
              waive any right to receive specific notice of each such change. It
              is your responsibility to periodically review these Legal Terms to
              stay informed of updates. You will be subject to, and will be
              deemed to have been made aware of and to have accepted, the
              changes in any revised Legal Terms by your continued use of the
              Services after the date such revised Legal Terms are posted.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              We recommend that you print a copy of these Legal Terms for your
              records.
            </p>
          </section>

          {/* Table of Contents */}
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              Table of Contents
            </h2>

            <ul className="list-decimal pl-6 text-sm space-y-2">
              {[
                { id: "services", text: "Our Services" },
                { id: "ip", text: "Intellectual Property Rights" },
                { id: "userreps", text: "User Representations" },
                { id: "userreg", text: "User Registration" },
                { id: "purchases", text: "Purchases and Payment" },
                { id: "prohibited", text: "Prohibited Activities" },
                { id: "ugc", text: "User Generated Contributions" },
                { id: "license", text: "Contribution License" },
                { id: "sitemanage", text: "Services Management" },
                { id: "ppyes", text: "Privacy Policy" },
                { id: "terms", text: "Term and Termination" },
                { id: "modifications", text: "Modifications and Interruptions" },
                { id: "law", text: "Governing Law" },
                { id: "disputes", text: "Dispute Resolution" },
                { id: "corrections", text: "Corrections" },
                { id: "disclaimer", text: "Disclaimer" },
                { id: "userdata", text: "User Data" },
                { id: "liability", text: "Limitations of Liability" },
                { id: "indemnification", text: "Indemnification" },
                {
                  id: "electronic",
                  text: "Electronic Communications, Transactions, and Signatures",
                },
                { id: "california", text: "California Users and Residents" },
                { id: "misc", text: "Miscellaneous" },
                { id: "contact", text: "Contact Us" },
              ].map((item) => (
                <li key={item.id}>
                  <HashLink
                    to={`#${item.id}`}
                    className="text-blue-500 hover:underline"
                    scroll={(el) =>
                      el.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    {item.text}
                  </HashLink>
                </li>
              ))}
            </ul>
          </section>

          {/* 1. Our Services */}
          <section id="services" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              1. Our Services
            </h2>
            <p className="text-sm leading-relaxed">
              The information provided when using the Services is not intended
              for distribution to or use by any person or entity in any
              jurisdiction or country where such distribution or use would be
              contrary to law or regulation or which would subject us to any
              registration requirement within such jurisdiction or country.
              Accordingly, those persons who choose to access the Services from
              other locations do so on their own initiative and are solely
              responsible for compliance with local laws, if and to the extent
              local laws are applicable.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              The Services are not tailored to comply with industry-specific
              regulations (Health Insurance Portability and Accountability Act
              (HIPAA), Federal Information Security Management Act (FISMA),
              etc.), so if your interactions would be subjected to such laws,
              you may not use the Services. You may not use the Services in a
              way that would violate the Gramm-Leach-Bliley Act (GLBA).
            </p>
          </section>

          {/* 2. Intellectual Property Rights */}
          <section id="ip" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              2. Intellectual Property Rights
            </h2>
            <h3 className="text-lg font-medium text-black mb-2">
              Our intellectual property
            </h3>
            <p className="text-sm leading-relaxed">
              We are the owner or the licensee of all intellectual property
              rights in our Services, including all source code, databases,
              functionality, software, website designs, audio, video, text,
              photographs, and graphics in the Services (collectively, the
              "Content"), as well as the trademarks, service marks, and logos
              contained therein (the "Marks").
            </p>
            <p className="text-sm leading-relaxed mt-4">
              Our Content and Marks are protected by copyright and trademark laws
              (and various other intellectual property rights and unfair
              competition laws) and treaties in the United States and around the
              world.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              The Content and Marks are provided in or through the Services "AS
              IS" for your personal, non-commercial use or internal business
              purpose only.
            </p>
            <h3 className="text-lg font-medium text-black mt-6 mb-2">
              Your use of our Services
            </h3>
            <p className="text-sm leading-relaxed">
              Subject to your compliance with these Legal Terms, including the{" "}
              <HashLink
                to="#prohibited"
                className="text-blue-500 hover:underline"
                scroll={(el) => el.scrollIntoView({ behavior: "smooth" })}
              >
                PROHIBITED ACTIVITIES
              </HashLink>{" "}
              section below, we grant you a non-exclusive, non-transferable,
              revocable license to:
            </p>
            <ul className="list-disc pl-6 text-sm mt-2">
              <li>access the Services; and</li>
              <li>
                download or print a copy of any portion of the Content to which
                you have properly gained access,
              </li>
            </ul>
            <p className="text-sm leading-relaxed mt-4">
              solely for your personal, non-commercial use or internal business
              purpose.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              Except as set out in this section or elsewhere in our Legal Terms,
              no part of the Services and no Content or Marks may be copied,
              reproduced, aggregated, republished, uploaded, posted, publicly
              displayed, encoded, translated, transmitted, distributed, sold,
              licensed, or otherwise exploited for any commercial purpose
              whatsoever, without our express prior written permission.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              If you wish to make any use of the Services, Content, or Marks
              other than as set out in this section or elsewhere in our Legal
              Terms, please address your request to:{" "}
              <a href="mailto:support@dacoidchat.com" className="text-blue-500 hover:underline">
                support@dacoidchat.com
              </a>. If we ever grant you the permission to post, reproduce, or
              publicly display any part of our Services or Content, you must
              identify us as the owners or licensors of the Services, Content,
              or Marks and ensure that any copyright or proprietary notice
              appears or is visible on posting, reproducing, or displaying our
              Content.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              We reserve all rights not expressly granted to you in and to the
              Services, Content, and Marks.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              Any breach of these Intellectual Property Rights will constitute a
              material breach of our Legal Terms and your right to use our
              Services will terminate immediately.
            </p>
            <h3 className="text-lg font-medium text-black mt-6 mb-2">
              Your submissions
            </h3>
            <p className="text-sm leading-relaxed">
              Please review this section and the{" "}
              <HashLink
                to="#prohibited"
                className="text-blue-500 hover:underline"
                scroll={(el) => el.scrollIntoView({ behavior: "smooth" })}
              >
                PROHIBITED ACTIVITIES
              </HashLink>{" "}
              section carefully prior to using our Services to understand the
              (a) rights you give us and (b) obligations you have when you post
              or upload any content through the Services.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              <strong>Submissions:</strong> By directly sending us any question,
              comment, suggestion, idea, feedback, or other information about
              the Services ("Submissions"), you agree to assign to us all
              intellectual property rights in such Submission. You agree that we
              shall own this Submission and be entitled to its unrestricted use
              and dissemination for any lawful purpose, commercial or otherwise,
              without acknowledgment or compensation to you.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              <strong>You are responsible for what you post or upload:</strong>{" "}
              By sending us Submissions through any part of the Services you:
            </p>
            <ul className="list-disc pl-6 text-sm mt-2">
              <li>
                confirm that you have read and agree with our{" "}
                <HashLink
                  to="#prohibited"
                  className="text-blue-500 hover:underline"
                  scroll={(el) => el.scrollIntoView({ behavior: "smooth" })}
                >
                  PROHIBITED ACTIVITIES
                </HashLink>{" "}
                and will not post, send, publish, upload, or transmit through
                the Services any Submission that is illegal, harassing, hateful,
                harmful, defamatory, obscene, bullying, abusive,
                discriminatory, threatening to any person or group, sexually
                explicit, false, inaccurate, deceitful, or misleading;
              </li>
              <li>to the extent permissible by applicable law, waive any and all moral rights to any such Submission;</li>
              <li>warrant that any such Submission are original to you or that you have the necessary rights and licenses to submit such Submissions and that you have full authority to grant us the above-mentioned rights in relation to your Submissions; and</li>
              <li>warrant and represent that your Submissions do not constitute confidential information.</li>
            </ul>
            <p className="text-sm leading-relaxed mt-4">
              You are solely responsible for your Submissions and you expressly
              agree to reimburse us for any and all losses that we may suffer
              because of your breach of (a) this section, (b) any third party’s
              intellectual property rights, or (c) applicable law.
            </p>
          </section>

          {/* 3. User Representations */}
          <section id="userreps" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              3. User Representations
            </h2>
            <p className="text-sm leading-relaxed">
              By using the Services, you represent and warrant that: (1) all
              registration information you submit will be true, accurate,
              current, and complete; (2) you will maintain the accuracy of such
              information and promptly update such registration information as
              necessary; (3) you have the legal capacity and you agree to
              comply with these Legal Terms; (4) you are not a minor in the
              jurisdiction in which you reside; (5) you will not access the
              Services through automated or non-human means, whether through a
              bot, script or otherwise; (6) you will not use the Services for
              any illegal or unauthorized purpose; and (7) your use of the
              Services will not violate any applicable law or regulation.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              If you provide any information that is untrue, inaccurate, not
              current, or incomplete, we have the right to suspend or terminate
              your account and refuse any and all current or future use of the
              Services (or any portion thereof).
            </p>
          </section>

          {/* 4. User Registration */}
          <section id="userreg" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              4. User Registration
            </h2>
            <p className="text-sm leading-relaxed">
              You may be required to register to use the Services. You agree to
              keep your password confidential and will be responsible for all
              use of your account and password. We reserve the right to remove,
              reclaim, or change a username you select if we determine, in our
              sole discretion, that such username is inappropriate, obscene, or
              otherwise objectionable.
            </p>
          </section>

          {/* 5. Purchases and Payment */}
          <section id="purchases" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              5. Purchases and Payment
            </h2>
            <p className="text-sm leading-relaxed">
              We accept the following forms of payment:
            </p>
            <p className="text-sm leading-relaxed mt-4">
              You agree to provide current, complete, and accurate purchase and
              account information for all purchases made via the Services. You
              further agree to promptly update account and payment information,
              including email address, payment method, and payment card
              expiration date, so that we can complete your transactions and
              contact you as needed. Sales tax will be added to the price of
              purchases as deemed required by us. We may change prices at any
              time. All payments shall be in US dollars.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              You agree to pay all charges at the prices then in effect for your
              purchases and any applicable shipping fees, and you authorize us
              to charge your chosen payment provider for any such amounts upon
              placing your order. We reserve the right to correct any errors or
              mistakes in pricing, even if we have already requested or
              received payment.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              We reserve the right to refuse any order placed through the
              Services. We may, in our sole discretion, limit or cancel
              quantities purchased per person, per household, or per order.
              These restrictions may include orders placed by or under the same
              customer account, the same payment method, and/or orders that use
              the same billing or shipping address. We reserve the right to
              limit or prohibit orders that, in our sole judgment, appear to be
              placed by dealers, resellers, or distributors.
            </p>
          </section>

          {/* 6. Prohibited Activities */}
          <section id="prohibited" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              6. Prohibited Activities
            </h2>
            <p className="text-sm leading-relaxed">
              You may not access or use the Services for any purpose other than
              that for which we make the Services available. The Services may
              not be used in connection with any commercial endeavors except
              those that are specifically endorsed or approved by us.
            </p>
            <p className="text-sm leading-relaxed mt-4">As a user of the Services, you agree not to:</p>
            <ul className="list-disc pl-6 text-sm mt-2">
              <li>Systematically retrieve data or other content from the Services to create or compile, directly or indirectly, a collection, compilation, database, or directory without written permission from us.</li>
              <li>Trick, defraud, or mislead us and other users, especially in any attempt to learn sensitive account information such as user passwords.</li>
              <li>Circumvent, disable, or otherwise interfere with security-related features of the Services, including features that prevent or restrict the use or copying of any Content or enforce limitations on the use of the Services and/or the Content contained therein.</li>
              <li>Disparage, tarnish, or otherwise harm, in our opinion, us and/or the Services.</li>
              <li>Use any information obtained from the Services in order to harass, abuse, or harm another person.</li>
              <li>Make improper use of our support services or submit false reports of abuse or misconduct.</li>
              <li>Use the Services in a manner inconsistent with any applicable laws or regulations.</li>
              <li>Engage in unauthorized framing of or linking to the Services.</li>
              <li>Upload or transmit (or attempt to upload or to transmit) viruses, Trojan horses, or other material, including excessive use of capital letters and spamming (continuous posting of repetitive text), that interferes with any party’s uninterrupted use and enjoyment of the Services or modifies, impairs, disrupts, alters, or interferes with the use, features, functions, operation, or maintenance of the Services.</li>
              <li>Engage in any automated use of the system, such as using scripts to send comments or messages, or using any data mining, robots, or similar data gathering and extraction tools.</li>
              <li>Delete the copyright or other proprietary rights notice from any Content.</li>
              <li>Attempt to impersonate another user or person or use the username of another user.</li>
              <li>Upload or transmit (or attempt to upload or to transmit) any material that acts as a passive or active information collection or transmission mechanism, including without limitation, clear graphics interchange formats ("gifs"), 1×1 pixels, web bugs, cookies, or other similar devices (sometimes referred to as "spyware" or "passive collection mechanisms" or "pcms").</li>
              <li>Interfere with, disrupt, or create an undue burden on the Services or the networks or services connected to the Services.</li>
              <li>Harass, annoy, intimidate, or threaten any of our employees or agents engaged in providing any portion of the Services to you.</li>
              <li>Attempt to bypass any measures of the Services designed to prevent or restrict access to the Services, or any portion of the Services.</li>
              <li>Copy or adapt the Services' software, including but not limited to Flash, PHP, HTML, JavaScript, or other code.</li>
              <li>Except as permitted by applicable law, decipher, decompile, disassemble, or reverse engineer any of the software comprising or in any way making up a part of the Services.</li>
              <li>Except as may be the result of standard search engine or Internet browser usage, use, launch, develop, or distribute any automated system, including without limitation, any spider, robot, cheat utility, scraper, or offline reader that accesses the Services, or use or launch any unauthorized script or other software.</li>
              <li>Use a buying agent or purchasing agent to make purchases on the Services.</li>
              <li>Make any unauthorized use of the Services, including collecting usernames and/or email addresses of users by electronic or other means for the purpose of sending unsolicited email, or creating user accounts by automated means or under false pretenses.</li>
              <li>Use the Services as part of any effort to compete with us or otherwise use the Services and/or the Content for any revenue-generating endeavor or commercial enterprise.</li>
            </ul>
          </section>

          {/* 7. User Generated Contributions */}
          <section id="ugc" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              7. User Generated Contributions
            </h2>
            <p className="text-sm leading-relaxed">
              The Services does not offer users to submit or post content. We may provide you with the opportunity to create, submit, post, display, transmit, perform, publish, distribute, or broadcast content and materials to us or on the Services, including but not limited to text, writings, video, audio, photographs, graphics, comments, suggestions, or personal information or other material (collectively, "Contributions"). Contributions may be viewable by other users of the Services and through third-party websites. As such, any Contributions you transmit may be treated in accordance with the Services' Privacy Policy. When you create or make available any Contributions, you thereby represent and warrant that:
            </p>
          </section>

          {/* 8. Contribution License */}
          <section id="license" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              8. Contribution License
            </h2>
            <p className="text-sm leading-relaxed">
              You and Services agree that we may access, store, process, and use any information and personal data that you provide following the terms of the Privacy Policy and your choices (including settings).
            </p>
            <p className="text-sm leading-relaxed mt-4">
              By submitting suggestions or other feedback regarding the Services, you agree that we can use and share such feedback for any purpose without compensation to you.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              We do not assert any ownership over your Contributions. You retain full ownership of all of your Contributions and any intellectual property rights or other proprietary rights associated with your Contributions. We are not liable for any statements or representations in your Contributions provided by you in any area on the Services. You are solely responsible for your Contributions to the Services and you expressly agree to exonerate us from any and all responsibility and to refrain from any legal action against us regarding your Contributions.
            </p>
          </section>

          {/* 9. Services Management */}
          <section id="sitemanage" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              9. Services Management
            </h2>
            <p className="text-sm leading-relaxed">
              We reserve the right, but not the obligation, to: (1) monitor the Services for violations of these Legal Terms; (2) take appropriate legal action against anyone who, in our sole discretion, violates the law or these Legal Terms, including without limitation, reporting such user to law enforcement authorities; (3) in our sole discretion and without limitation, refuse, restrict access to, limit the availability of, or disable (to the extent technologically feasible) any of your Contributions or any portion thereof; (4) in our sole discretion and without limitation, notice, or liability, to remove from the Services or otherwise disable all files and content that are excessive in size or are in any way burdensome to our systems; and (5) otherwise manage the Services in a manner designed to protect our rights and property and to facilitate the proper functioning of the Services.
            </p>
          </section>

          {/* 10. Privacy Policy */}
          <section id="ppyes" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              10. Privacy Policy
            </h2>
            <p className="text-sm leading-relaxed">
              We care about data privacy and security. Please review our Privacy Policy:{" "}
              <a
                href="https://dacoidchat.com/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline"
              >
                https://dacoidchat.com/privacy-policy
              </a>. By using the Services, you agree to be bound by our Privacy Policy, which is incorporated into these Legal Terms. Please be advised the Services are hosted in the United States. If you access the Services from any other region of the world with laws or other requirements governing personal data collection, use, or disclosure that differ from applicable laws in the United States, then through your continued use of the Services, you are transferring your data to the United States, and you expressly consent to have your data transferred to and processed in the United States.
            </p>
          </section>

          {/* 11. Term and Termination */}
          <section id="terms" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              11. Term and Termination
            </h2>
            <p className="text-sm leading-relaxed">
              These Legal Terms shall remain in full force and effect while you use the Services.{" "}
              <strong>
                WITHOUT LIMITING ANY OTHER PROVISION OF THESE LEGAL TERMS, WE RESERVE THE RIGHT TO, IN OUR SOLE DISCRETION AND WITHOUT NOTICE OR LIABILITY, DENY ACCESS TO AND USE OF THE SERVICES (INCLUDING BLOCKING CERTAIN IP ADDRESSES), TO ANY PERSON FOR ANY REASON OR FOR NO REASON, INCLUDING WITHOUT LIMITATION FOR BREACH OF ANY REPRESENTATION, WARRANTY, OR COVENANT CONTAINED IN THESE LEGAL TERMS OR OF ANY APPLICABLE LAW OR REGULATION. WE MAY TERMINATE YOUR USE OR PARTICIPATION IN THE SERVICES OR DELETE YOUR ACCOUNT AND ANY CONTENT OR INFORMATION THAT YOU POSTED AT ANY TIME, WITHOUT WARNING, IN OUR SOLE DISCRETION.
              </strong>
            </p>
            <p className="text-sm leading-relaxed mt-4">
              If we terminate or suspend your account for any reason, you are prohibited from registering and creating a new account under your name, a fake or borrowed name, or the name of any third party, even if you may be acting on behalf of the third party. In addition to terminating or suspending your account, we reserve the right to take appropriate legal action, including without limitation pursuing civil, criminal, and injunctive redress.
            </p>
          </section>

          {/* 12. Modifications and Interruptions */}
          <section id="modifications" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              12. Modifications and Interruptions
            </h2>
            <p className="text-sm leading-relaxed">
              We reserve the right to change, modify, or remove the contents of the Services at any time or for any reason at our sole discretion without notice. However, we have no obligation to update any information on our Services. We will not be liable to you or any third party for any modification, price change, suspension, or discontinuance of the Services.
            </p>
            <p className="text-sm leading-relaxed mt-4">
              We cannot guarantee the Services will be available at all times. We may experience hardware, software, or other problems or need to perform maintenance related to the Services, resulting in interruptions, delays, or errors. We reserve the right to change, revise, update, suspend, discontinue, or otherwise modify the Services at any time or for any reason without notice to you. You agree that we have no liability whatsoever for any loss, damage, or inconvenience caused by your inability to access or use the Services during any downtime or discontinuance of the Services. Nothing in these Legal Terms will be construed to obligate us to maintain and support the Services or to supply any corrections, updates, or releases in connection therewith.
            </p>
          </section>

          {/* 13. Governing Law */}
          <section id="law" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">13. Governing Law</h2>
            <p className="text-sm leading-relaxed">
              These Legal Terms and your use of the Services are governed by and construed in accordance with the laws of the State of Wyoming applicable to agreements made and to be entirely performed within the State of Wyoming, without regard to its conflict of law principles.
            </p>
          </section>

          {/* 14. Dispute Resolution */}
          <section id="disputes" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">
              14. Dispute Resolution
            </h2>
            <h3 className="text-lg font-medium text-black mb-2">Informal Negotiations</h3>
            <p className="text-sm leading-relaxed">
              To expedite resolution and control the cost of any dispute, controversy, or claim related to these Legal Terms (each a "Dispute" and collectively, the "Disputes") brought by either you or us (individually, a "Party" and collectively, the "Parties"), the Parties agree to first attempt to negotiate any Dispute (except those Disputes expressly provided below) informally for at least days before initiating arbitration. Such informal negotiations commence upon written notice from one Party to the other Party.
            </p>
            <h3 className="text-lg font-medium text-black mt-6 mb-2">Binding Arbitration</h3>
            <p className="text-sm leading-relaxed">
              Any dispute arising out of or in connection with these Legal Terms, including any question regarding its existence, validity, or termination, shall be referred to and finally resolved by the International Commercial Arbitration Court under the European Arbitration Chamber (Belgium, Brussels, Avenue Louise, 146) according to the Rules of this ICAC, which, as a result of referring to it, is considered as the part of this clause. The number of arbitrators shall be . The seat, or legal place, or arbitration shall be . The language of the proceedings shall be . The governing law of these Legal Terms shall be substantive law of _____.
            </p>
            <h3 className="text-lg font-medium text-black mt-6 mb-2">Restrictions</h3>
            <p className="text-sm leading-relaxed">
              The Parties agree that any arbitration shall be limited to the Dispute between the Parties individually. To the full extent permitted by law, (a) no arbitration shall be joined with any other proceeding; (b) there is no right or authority for any Dispute to be arbitrated on a class-action basis or to utilize class action procedures; and (c) there is no right or authority for any Dispute to be brought in a purported representative capacity on behalf of the general public or any other persons.
            </p>
            <h3 className="text-lg font-medium text-black mt-6 mb-2">Exceptions to Informal Negotiations and Arbitration</h3>
            <p className="text-sm leading-relaxed">
              The Parties agree that the following Disputes are not subject to the above provisions concerning informal negotiations binding arbitration: (a) any Disputes seeking to enforce or protect, or concerning the validity of, any of the intellectual property rights of a Party; (b) any Dispute related to, or arising from, allegations of theft, piracy, invasion of privacy, or unauthorized use; and (c) any claim for injunctive relief. If this provision is found to be illegal or unenforceable, then neither Party will elect to arbitrate any Dispute falling within that portion of this provision found to be illegal or unenforceable and such Dispute shall be decided by a court of competent jurisdiction within the courts listed for jurisdiction above, and the Parties agree to submit to the personal jurisdiction of that court.
            </p>
          </section>

          {/* 15. Corrections */}
          <section id="corrections" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">15. Corrections</h2>
            <p className="text-sm leading-relaxed">
              There may be information on the Services that contains typographical errors, inaccuracies, or omissions, including descriptions, pricing, availability, and various other information. We reserve the right to correct any errors, inaccuracies, or omissions and to change or update the information on the Services at any time, without prior notice.
            </p>
          </section>

          {/* 16. Disclaimer */}
          <section id="disclaimer" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">16. Disclaimer</h2>
            <p className="text-sm leading-relaxed">
              <strong>
                THE SERVICES ARE PROVIDED ON AN AS-IS AND AS-AVAILABLE BASIS. YOU AGREE THAT YOUR USE OF THE SERVICES WILL BE AT YOUR SOLE RISK. TO THE FULLEST EXTENT PERMITTED BY LAW, WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, IN CONNECTION WITH THE SERVICES AND YOUR USE THEREOF, INCLUDING, WITHOUT LIMITATION, THE IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE MAKE NO WARRANTIES OR REPRESENTATIONS ABOUT THE ACCURACY OR COMPLETENESS OF THE SERVICES' CONTENT OR THE CONTENT
              </strong>
            </p>
          </section>

          {/* 17. User Data */}
          <section id="userdata" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">17. User Data</h2>
            <p className="text-sm leading-relaxed">
              SMS Consent and Messaging Terms
            </p>
            <p className="text-sm leading-relaxed mt-2">
              By providing your mobile number and opting in, you consent to receive SMS messages from Dacoid Labs LLC. These may include:
            </p>
            <ul className="list-disc pl-6 text-sm mt-2">
              <li>Conversational (e.g., responses, confirmations)</li>
              <li>Informational (e.g., service updates, alerts)</li>
              <li>Promotional (e.g., offers, announcements)</li>
            </ul>
            <p className="text-sm leading-relaxed mt-2">
              If you consent to receive conversational, informational, and promotional SMS from Dacoid Labs, you agree to receive messages related to product updates, service alerts, and promotional campaigns. Message frequency may vary based on user activity.
            </p>
            <p className="text-sm leading-relaxed mt-2">
              • Reply STOP to opt-out; Reply HELP for support<br />
              • Message & data rates may apply<br />
              • Messaging frequency may vary<br />
              • Visit <a href="https://dacoidchat.com/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">https://dacoidchat.com/privacy-policy</a> to see our Privacy Policy and terms and conditions
            </p>
            <p className="text-sm leading-relaxed mt-2">
              We do not share your SMS opt-in or mobile consent with any third parties or affiliates.
            </p>
          </section>

          {/* Note: The document cuts off here. Below are placeholders for the remaining sections based on the Table of Contents */}
          
          {/* 18. Limitations of Liability */}
          {/* The content below is left as placeholders in your original file.
              Fill them with your finalized legal language as needed. */}
          <section id="liability" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">Limitations of Liability</h2>
            <p className="text-sm leading-relaxed">
              [Content not provided in the document. Placeholder for completion based on standard terms.]
            </p>
          </section>

          {/* 19. Indemnification */}
          <section id="indemnification" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">Indemnification</h2>
            <p className="text-sm leading-relaxed">
              [Content not provided in the document. Placeholder for completion based on standard terms.]
            </p>
          </section>

          {/* 20. Electronic Communications, Transactions, and Signatures */}
          <section id="electronic" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">Electronic Communications, Transactions, and Signatures</h2>
            <p className="text-sm leading-relaxed">
              [Content not provided in the document. Placeholder for completion based on standard terms.]
            </p>
          </section>

          {/* 21. California Users and Residents */}
          <section id="california" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">California Users and Residents</h2>
            <p className="text-sm leading-relaxed">
              [Content not provided in the document. Placeholder for completion based on standard terms.]
            </p>
          </section>

          {/* 22. Miscellaneous */}
          <section id="misc" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">Miscellaneous</h2>
            <p className="text-sm leading-relaxed">
              [Content not provided in the document. Placeholder for completion based on standard terms.]
            </p>
          </section>

          {/* 23. Contact Us */}
          <section id="contact" className="mb-8">
            <h2 className="text-xl font-semibold text-black mb-4">Contact Us</h2>
            <p className="text-sm leading-relaxed">
              If you have any questions about these Legal Terms, please contact us at:
            </p>
            <p className="text-sm leading-relaxed mt-2">
              Dacoid Labs LLC<br />
              30 N Gould St Ste R, Sheridan, WY 82801, United States<br />
              Email:{" "}
              <a href="mailto:support@dacoidchat.com" className="text-blue-500 hover:underline">
                support@dacoidchat.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
