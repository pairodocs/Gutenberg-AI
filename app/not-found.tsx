import Link from "next/link";

export default function NotFound() {
  return (
    <main className="content">
      <div className="card lockscreen">
        <h2 style={{ fontSize: 18 }}>That page is not in the workspace</h2>
        <p className="muted">Use the sidebar, or go back to the command center.</p>
        <Link className="btn primary" href="/">Open the command center</Link>
      </div>
    </main>
  );
}
