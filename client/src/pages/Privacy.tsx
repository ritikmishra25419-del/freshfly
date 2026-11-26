import LegalLayout from '../components/LegalLayout';
import { LEGAL } from '../config/legal';

export default function Privacy() {
  return (
    <LegalLayout title="Privacy Policy">
      <h2>1. What we collect</h2>
      <ul>
        <li>Account details: name, email, role, and a hashed password (we never store your password in readable form).</li>
        <li>Profile details you add: bio, education, hourly rate, availability.</li>
        <li>Work activity: job posts, applications, cover letters, ratings, mentor reviews.</li>
        <li>Portfolio projects, skills and assessment results, badges.</li>
        <li>Messages between users, community posts and comments.</li>
        <li>Notifications generated for your account.</li>
      </ul>

      <h2>2. How we use it</h2>
      <p>
        To run {LEGAL.appName}: sign you in, show jobs, connect clients and freshers, deliver
        notifications and verification or password-reset emails, calculate tiers and badges, and
        keep the community safe.
      </p>

      <h2>3. Who can see what</h2>
      <ul>
        <li>Your Career Passport, portfolio, skills, badges and mentor reviews can be seen by other signed-in users.</li>
        <li>Community posts and comments can be seen by other signed-in users.</li>
        <li>Messages are visible to the people in that conversation. The person running {LEGAL.appName} can technically access stored data to operate and moderate the service.</li>
        <li>Clients can see an applicant's tier, bio, hourly rate and cover letter when they apply.</li>
      </ul>

      <h2>4. Email</h2>
      <p>
        We send verification and password-reset emails through an email provider. We do not send
        marketing email without a clear choice from you.
      </p>

      <h2>5. Browser storage</h2>
      <p>
        We keep a sign-in token and small preferences (theme, learning roadmap progress, notice
        dismissal) in your browser's storage. Clearing your browser data removes them.
      </p>

      <h2>6. Security</h2>
      <p>
        Passwords are hashed, and access to data requires signing in. No online service is
        perfectly secure, so please use a strong, unique password.
      </p>

      <h2>7. Sharing</h2>
      <p>
        We do not sell your data. We use service providers such as hosting and email to run the
        site. If we add analytics or error tracking, we will update this page to say so.
      </p>

      <h2>8. Keeping and deleting your data</h2>
      <p>
        We keep your data while your account exists. To request a copy or deletion of your
        account and data, email {LEGAL.contactEmail}. Self-service deletion is not built yet.
      </p>

      <h2>9. Age</h2>
      <p>
        If you are under 18, use {LEGAL.appName} with a parent or guardian's permission and avoid
        sharing sensitive personal details.
      </p>

      <h2>10. Changes and contact</h2>
      <p>
        We will update this policy as the product changes. Questions: {LEGAL.contactEmail}
      </p>
    </LegalLayout>
  );
}