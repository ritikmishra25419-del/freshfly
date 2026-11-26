import LegalLayout from '../components/LegalLayout';
import { LEGAL } from '../config/legal';

export default function Terms() {
  return (
    <LegalLayout title="Terms of Use">
      <h2>1. About this beta</h2>
      <p>
        {LEGAL.appName} is a free beta service run by {LEGAL.operator}. It helps freshers build
        a track record, find beginner-friendly work, and get feedback from mentors. Features may
        change, break or be removed while we test.
      </p>

      <h2>2. No payments through {LEGAL.appName}</h2>
      <p>
        {LEGAL.appName} does not hold, process or guarantee any money. Budgets shown on jobs are
        what the client has stated. Any payment is agreed and made directly between the client and
        the fresher, at their own risk. We are not responsible for unpaid work, disputes or
        losses between users.
      </p>

      <h2>3. Accounts and roles</h2>
      <p>
        You can join as a Fresher, Client or Mentor. Give accurate information, keep your password
        private, and tell us if you think your account was accessed by someone else. You are
        responsible for activity on your account. If you are under 18, use {LEGAL.appName} only
        with the permission of a parent or guardian.
      </p>

      <h2>4. Tiers, badges, skills and reviews</h2>
      <p>
        Tiers, badges, skill verifications and mentor reviews are signals produced by our rules
        and by individual people. They are not guarantees of ability, quality or character. Skill
        assessments are short quizzes and do not replace professional qualification. Mentor
        reviews are the opinion of the mentor who wrote them.
      </p>

      <h2>5. Your content</h2>
      <p>
        You own what you post (profile, portfolio, messages, community posts). You give us
        permission to store and display it within {LEGAL.appName} so the service can work. Only
        post things you have the right to share.
      </p>

      <h2>6. Acceptable use</h2>
      <ul>
        <li>No harassment, hate, threats or sexual content.</li>
        <li>No spam, scams, or asking users to pay for fake jobs.</li>
        <li>No fake accounts, fake reviews or manipulating tiers and badges.</li>
        <li>No attempts to break, overload or probe the service.</li>
        <li>No sharing other people's private information.</li>
      </ul>

      <h2>7. Removal and suspension</h2>
      <p>
        We may remove content or suspend accounts that break these terms or put others at risk.
        You can stop using {LEGAL.appName} at any time and ask us to delete your account.
      </p>

      <h2>8. No warranty and limited liability</h2>
      <p>
        The service is provided "as is" during beta. To the extent the law allows, we are not
        liable for losses arising from using {LEGAL.appName}, including lost work, lost income,
        or disputes between users.
      </p>

      <h2>9. Changes</h2>
      <p>
        We may update these terms as the product changes. The date at the top shows the latest
        version. Continuing to use {LEGAL.appName} means you accept the updated terms.
      </p>

      <h2>10. Contact</h2>
      <p>Questions or reports: {LEGAL.contactEmail}</p>
    </LegalLayout>
  );
}