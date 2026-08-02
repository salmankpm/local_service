import { Link } from 'react-router-dom';
import './Footer.css';

const cols = [
  { title: 'Services', links: [['Electrical', '/search?skill=electrical'], ['Plumbing', '/search?skill=plumbing'], ['Tutoring', '/search?skill=tutoring'], ['Beauty', '/search?skill=beauty']] },
  { title: 'Company',  links: [['About', '#'], ['Blog', '#'], ['Careers', '#'], ['Press', '#']] },
  { title: 'Support',  links: [['Help center', '#'], ['Safety', '#'], ['Privacy', '#'], ['Terms', '#']] },
];

export default function Footer() {
  return (
    <footer className="footer-wrapper">
      <div className="footer-container">
        <div className="footer-brand-col">
          <div className="footer-brand">
            sewa<span className="footer-accent">.</span>
          </div>
          <p className="footer-desc">
            Connecting Calicut's skilled workers with people who need them. Built for the local economy.
          </p>
        </div>

        {cols.map(({ title, links }) => (
          <div key={title} className="footer-col">
            <h4 className="footer-col-title">{title}</h4>
            <ul className="footer-links">
              {links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="footer-link">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="footer-bottom">
        <p className="footer-bottom-text">© 2024 Sewa. All rights reserved.</p>
        <p className="footer-bottom-text">Made with ♥ in Calicut</p>
      </div>
    </footer>
  );
}