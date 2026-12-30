export default function Home({ onStart }) {
  const features = [
    ["Student Records", "Add, edit and delete student details in one place."],
    ["Search & Paging", "Find any student quickly and browse long lists page by page."],
    ["CSV Export", "Download all student records as a spreadsheet file."],
    ["Dashboard", "See totals, recent additions and course-wise counts at a glance."],
  ];

  return (
    <div className="home">
      <header className="home-nav">
        <span className="home-brand">Student Management System</span>
        <button className="btn btn-secondary" onClick={onStart}>Login</button>
      </header>
      <section className="home-hero">
        <h1 className="home-title">Student Management System</h1>
        <p className="home-text">Register students, search and manage records, export data to CSV, and view summary statistics on a dashboard.</p>
        <button className="btn btn-primary home-cta" onClick={onStart}>Get Started</button>
      </section>
      <section className="home-features">
        {features.map(([title, text]) => (
          <div className="feature-card" key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
